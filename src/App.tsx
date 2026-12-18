import { GameProvider, useGame } from './game/state';
import MainMenu from './components/MainMenu';
import Desktop from './components/Desktop';
import Toasts from './components/Toasts';

function Root() {
  const { screen } = useGame();
  return (
    <>
      <div className="app-root">{screen === 'menu' ? <MainMenu /> : <Desktop />}</div>
      <Toasts />
    </>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Root />
    </GameProvider>
  );
}
