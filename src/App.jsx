import { useState } from "react";
import { gql, useLazyQuery } from "@apollo/client";
import "./App.css";

// --- 🔗 QUERIES CONECTADAS A TU BACKEND EN RENDER ---
const GET_BREED = gql`
  query GetBreed($id: ID!) {
    breed(id: $id) {
      id
      name
      origin
      temperament
      description
      image {
        url
      }
    }
  }
`;

const GET_STUDENTS = gql`
  query {
    students {
      id
      firstName
      lastName
      age
      grade
      email
      major
      phone
      address
    }
  }
`;

function App() {
  const [queryType, setQueryType] = useState("breed");
  const [breedId, setBreedId] = useState("");
  const [selectedFields, setSelectedFields] = useState([]);

  // Lazy queries para ejecutar bajo demanda
  const [getBreed, { data: breedData }] = useLazyQuery(GET_BREED);
  const [getStudents, { data: studentsData }] = useLazyQuery(GET_STUDENTS);

  const handleCheckboxChange = (field) => {
    setSelectedFields((prev) =>
      prev.includes(field)
        ? prev.filter((f) => f !== field)
        : [...prev, field]
    );
  };

  const handleQuery = () => {
    if (queryType === "breed") {
      if (!breedId) return alert("Ingrese un ID de raza");
      getBreed({ variables: { id: breedId } });
    } else {
      getStudents();
    }
  };

  const renderResults = () => {
    if (queryType === "breed" && breedData?.breed) {
      const breed = breedData.breed;
      return (
        <div className="result">
          <h3>Resultado de la raza</h3>
          {selectedFields.map((field) => (
            <p key={field}>
              <strong>{field}:</strong>{" "}
              {field === "image" ? (
                breed.image?.url ? (
                  <img src={breed.image.url} alt={breed.name} width="150" />
                ) : (
                  "Sin imagen"
                )
              ) : (
                breed[field]
              )}
            </p>
          ))}
        </div>
      );
    }

    if (queryType === "students" && studentsData?.students) {
      return (
        <div className="result">
          <h3>Lista de estudiantes</h3>
          {studentsData.students.map((student) => (
            <div key={student.id} className="student">
              {selectedFields.map((field) => (
                <p key={field}>
                  <strong>{field}:</strong> {student[field]}
                </p>
              ))}
              <hr />
            </div>
          ))}
        </div>
      );
    }

    return <p>Sin resultados aún.</p>;
  };

  const fields =
    queryType === "breed"
      ? ["id", "name", "origin", "temperament", "description", "image"]
      : [
        "id",
        "firstName",
        "lastName",
        "age",
        "grade",
        "email",
        "major",
        "phone",
        "address",
      ];

  return (
    <div className="container">
      <h1>Cliente GraphQL - Apollo</h1>

      <div className="controls">
        <label>
          <input
            type="radio"
            name="queryType"
            value="breed"
            checked={queryType === "breed"}
            onChange={() => setQueryType("breed")}
          />
          Consultar raza de gato
        </label>

        <label>
          <input
            type="radio"
            name="queryType"
            value="students"
            checked={queryType === "students"}
            onChange={() => setQueryType("students")}
          />
          Consultar estudiantes
        </label>
      </div>

      {queryType === "breed" && (
        <input
          type="text"
          placeholder="ID de la raza (ej: abys)"
          value={breedId}
          onChange={(e) => setBreedId(e.target.value)}
        />
      )}

      <div className="checkboxes">
        <h3>Campos disponibles:</h3>
        {fields.map((field) => (
          <label key={field}>
            <input
              type="checkbox"
              checked={selectedFields.includes(field)}
              onChange={() => handleCheckboxChange(field)}
            />
            {field}
          </label>
        ))}
      </div>

      <button onClick={handleQuery}>Ejecutar consulta</button>

      <h3>Resultado:</h3>
      {renderResults()}
    </div>
  );
}

export default App;
