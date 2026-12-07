// Ícones de traço (desenho próprio, no estilo de ícones de linha).
const PATHS = {
  mapa: "<path d=\"M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z\"/><path d=\"M9 4v14M15 6v14\"/>",
  atualizar: "<path d=\"M20 11a8 8 0 1 0-2.3 5.7\"/><path d=\"M20 4v7h-7\"/>",
  home: "<path d=\"M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z\"/>",
  chart: "<path d=\"M3 3v18h18\"/><path d=\"M7 15l4-4 3 3 5-6\"/>",
  card: "<rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"2\"/><path d=\"M2 10h20M6 15h4\"/>",
  kanban: "<rect x=\"3\" y=\"3\" width=\"7\" height=\"9\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"5\" rx=\"1.5\"/><rect x=\"14\" y=\"12\" width=\"7\" height=\"9\" rx=\"1.5\"/><rect x=\"3\" y=\"16\" width=\"7\" height=\"5\" rx=\"1.5\"/>",
  pause: "<path d=\"M9 5v14M15 5v14\"/>",
  play: "<path d=\"M7 4l13 8-13 8z\"/>",
  bell: "<path d=\"M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9\"/><path d=\"M10 21h4\"/>",
  arrow: "<path d=\"M7 17 17 7M8 7h9v9\"/>",
  users: "<circle cx=\"9\" cy=\"8\" r=\"4\"/><path d=\"M2 21c0-4 3-6 7-6s7 2 7 6\"/><path d=\"M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5\"/>",
  dollar: "<path d=\"M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6\"/>",
  store: "<path d=\"M3 9l1.5-5h15L21 9H3zM3 9v3a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9M5 14v7h14v-7\"/>",
  target: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>",
  headset: "<path d=\"M4 14v-2a8 8 0 0 1 16 0v2\"/><rect x=\"2\" y=\"14\" width=\"5\" height=\"7\" rx=\"2\"/><rect x=\"17\" y=\"14\" width=\"5\" height=\"7\" rx=\"2\"/>",
  layers: "<path d=\"M12 2 2 7l10 5 10-5z\"/><path d=\"M2 12l10 5 10-5M2 17l10 5 10-5\"/>",
  trend: "<path d=\"M3 17l6-6 4 4 8-8\"/><path d=\"M15 7h6v6\"/>",
  megaphone: "<path d=\"M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z\"/><path d=\"M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14\"/>",
  wallet: "<path d=\"M3 7a2 2 0 0 1 2-2h13v4\"/><rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M16 13h2\"/>",
  pie: "<path d=\"M21 12A9 9 0 1 1 12 3v9z\"/><path d=\"M15 3.5A9 9 0 0 1 20.5 9H15z\"/>",
  receipt: "<path d=\"M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z\"/><path d=\"M9 8h6M9 12h6\"/>",
  calc: "<rect x=\"4\" y=\"2\" width=\"16\" height=\"20\" rx=\"2\"/><path d=\"M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8\"/>",
  sair: "<path d=\"M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4\"/><path d=\"M16 17l5-5-5-5M21 12H9\"/>",
  tv: "<rect x=\"2\" y=\"4\" width=\"20\" height=\"13\" rx=\"2\"/><path d=\"M8 21h8M12 17v4\"/>",
} as const;

export type NomeIcone = keyof typeof PATHS;

export function Icone({ nome }: { nome: NomeIcone }) {
  // Conteúdo fixo deste arquivo, não vem de dados externos.
  return <svg className="gl-i" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PATHS[nome] }} />;
}
