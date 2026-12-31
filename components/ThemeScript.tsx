/** Runs before first paint so a saved dark theme never flashes light. */
export function ThemeScript() {
  const code = `try{if(localStorage.getItem("tingy-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
