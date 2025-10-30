import { useState } from "react";
import { useLazyQuery, gql } from "@apollo/client";

export default function QueryBuilder() {
    const [queryType, setQueryType] = useState("students");
    const [selectedFields, setSelectedFields] = useState([]);
    const [breedId, setBreedId] = useState("");
    const [getData, { data, loading, error }] = useLazyQuery(
        queryType === "students"
            ? gql`
          query GetStudents($fields: [String]) {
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
        `
            : gql`
          query GetBreed($id: ID!) {
            breed(id: $id) {
              id
              name
              origin
              temperament
              description
              life_span
              wikipedia_url
              image {
                url
              }
            }
          }
        `,
        {
            variables:
                queryType === "students"
                    ? {}
                    : {
                        id: breedId,
                    },
        }
    );

    const fieldsByType = {
        students: [
            "id",
            "firstName",
            "lastName",
            "age",
            "grade",
            "email",
            "major",
            "phone",
            "address",
        ],
        breed: [
            "id",
            "name",
            "origin",
            "temperament",
            "description",
            "life_span",
            "wikipedia_url",
            "image",
        ],
    };

    const handleFieldToggle = (field) => {
        setSelectedFields((prev) =>
            prev.includes(field)
                ? prev.filter((f) => f !== field)
                : [...prev, field]
        );
    };

    const handleSubmit = () => {
        getData();
    };

    return (
        <div style={{ padding: "1rem" }}>
            <h2>GraphQL Query Builder</h2>

            <div style={{ marginBottom: "1rem" }}>
                <label>Seleccione el tipo de consulta: </label>
                <select
                    value={queryType}
                    onChange={(e) => {
                        setQueryType(e.target.value);
                        setSelectedFields([]);
                    }}
                >
                    <option value="students">Students</option>
                    <option value="breed">Cat Breeds</option>
                </select>
            </div>

            {queryType === "breed" && (
                <div>
                    <label>Breed ID: </label>
                    <input
                        value={breedId}
                        onChange={(e) => setBreedId(e.target.value)}
                        placeholder="Ej: abys"
                    />
                </div>
            )}

            <h3>Seleccione los campos:</h3>
            {fieldsByType[queryType].map((field) => (
                <div key={field}>
                    <label>
                        <input
                            type="checkbox"
                            checked={selectedFields.includes(field)}
                            onChange={() => handleFieldToggle(field)}
                        />
                        {field}
                    </label>
                </div>
            ))}

            <button onClick={handleSubmit} disabled={loading}>
                {loading ? "Consultando..." : "Ejecutar consulta"}
            </button>

            {error && <p style={{ color: "red" }}>Error: {error.message}</p>}

            {data && (
                <pre style={{ background: "#eee", padding: "1rem", marginTop: "1rem" }}>
                    {JSON.stringify(data, null, 2)}
                </pre>
            )}
        </div>
    );
}
