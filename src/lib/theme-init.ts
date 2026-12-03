/** Applies the saved accent/contrast (see components/theme-picker.tsx) before first paint, so there's no flash. */
export const themeInitScript = `try{var d=document.documentElement,a=localStorage.getItem("accent"),c=localStorage.getItem("contrast");if(a)d.dataset.accent=a;if(c)d.dataset.contrast=c}catch(e){}`;
