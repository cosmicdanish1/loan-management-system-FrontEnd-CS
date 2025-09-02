interface OpenWindowOptions {
  width?: number;
  height?: number;
  name: string;
  html: string;
  scripts?: string[];
  styles?: string[];
}

export const openCustomWindow = ({
  width = 800,
  height = 600,
  name,
  html,
  scripts = [],
  styles = [],
}: OpenWindowOptions) => {
  const left = (window.screen.width - width) / 2;
  const top = (window.screen.height - height) / 2;
  
  const newWindow = window.open(
    '',
    name,
    `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`
  );

  if (!newWindow) return null;

  newWindow.document.write(html);
  
  // Add styles
  styles.forEach(style => {
    const link = document.createElement('link');
    link.href = style;
    link.rel = 'stylesheet';
    newWindow.document.head.appendChild(link);
  });
  
  // Add scripts
  scripts.forEach(script => {
    const scriptEl = document.createElement('script');
    scriptEl.src = script;
    scriptEl.crossOrigin = 'anonymous';
    newWindow.document.body.appendChild(scriptEl);
  });
  
  newWindow.document.close();
  return newWindow;
};
