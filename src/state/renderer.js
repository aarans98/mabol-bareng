/* Lets any module ask for a redraw without importing the app (which would be circular). */
let renderScreen = () => {};

export const setRenderer = (renderFunction) => {
  renderScreen = renderFunction;
};

export const render = () => renderScreen();
