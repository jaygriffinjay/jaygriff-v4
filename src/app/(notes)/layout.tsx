// No site chrome: each note's PageLayout draws the documentation layout (sidebar, bar, article, contents) itself,
// since the sidebar follows the page being read and a layout doesn't re-render between pages
export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
