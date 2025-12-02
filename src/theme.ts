export const setTheme = (mode: 'light' | 'dark') => {
  const root = document.documentElement;
  if (mode === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');
};
export const toggleTheme = () => {
  document.documentElement.classList.toggle('dark');
};
