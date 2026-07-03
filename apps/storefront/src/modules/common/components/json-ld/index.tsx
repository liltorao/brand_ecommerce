// Renders a JSON-LD structured-data script. `<` is escaped so the serialized
// JSON can never break out of the <script> tag (XSS-safe).
const JsonLd = ({ data }: { data: object | object[] }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    }}
  />
)

export default JsonLd
