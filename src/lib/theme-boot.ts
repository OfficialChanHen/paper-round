export const THEME_KEY = "paper-round:theme";
export const ACCESS_KEY = "paper-round:access:v1";

// Runs in <head> before first paint so a saved theme never flashes the other one,
// returning visitors never flash the newcomer headline, and accessibility choices apply from the start.
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;if(localStorage.getItem("paper-round:archive:v1"))document.documentElement.dataset.returning="";var a=JSON.parse(localStorage.getItem("${ACCESS_KEY}")||"{}")||{},d=document.documentElement.dataset;if(a.reduceMotion===true)d.motion="reduce";if(a.largeText===true)d.text="large";if(a.moreContrast===true)d.contrast="more"}catch(e){}`;
