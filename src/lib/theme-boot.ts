export const THEME_KEY = "paper-round:theme";

// Runs in <head> before first paint so a saved theme never flashes the other one.
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
