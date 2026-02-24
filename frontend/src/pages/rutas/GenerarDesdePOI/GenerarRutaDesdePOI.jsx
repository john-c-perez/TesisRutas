import { useState } from "react";
import { useRutas } from "../../../hooks/useRutas/useRutas";
import { Button } from "../../../components/ui/Button";
import { Card, CardHeader, CardContent, CardTitle } from "../../../components/ui/Card";

export default function GenerarRutaDesdePOI() {
  const { generateRouteFromPOI } = useRutas();
  const [poiId, setPoiId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // contrato backend verificable: { poi_id }
      const data = await generateRouteFromPOI({ poi_id: poiId });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Generar Ruta desde POI</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <input
            value={poiId}
            onChange={(e) => setPoiId(e.target.value)}
            placeholder="POI ID inicial"
            className="w-full border rounded px-3 py-2 font-mono text-sm"
          />

          <Button onClick={handleGenerate} disabled={loading || !poiId.trim()}>
            {loading ? "Generando..." : "Generar"}
          </Button>

          {result && (
            <pre className="bg-muted p-3 rounded text-xs overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
