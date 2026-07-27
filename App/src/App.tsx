import { Redirect, Route, Switch } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from "@ionic/react";
import {
  homeOutline,
  walletOutline,
  cashOutline,
  logOutOutline,
} from "ionicons/icons";
import { IonReactRouter } from '@ionic/react-router';
import { useState, useEffect } from 'react';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';
import './theme/variables.css';

import Dashboard from './pages/Dashboard/Dashboard';
import Carteiras from './pages/Carteiras/Carteiras';
import Despesas from './pages/Despesas/Despesas';
import Login from './pages/Login/Login';
import Cadastro from './pages/Cadastro/Cadastro';

setupIonicReact();

const PrivateTabs: React.FC<{ onLogout: () => void }> = ({onLogout}) => {
  const handleLogout = () => {
    localStorage.removeItem('usuario_id');
    localStorage.removeItem('usuario_nome');
    localStorage.removeItem('usuario_email');
    localStorage.removeItem('usuario_tipo');
    onLogout();
  };

  if (!localStorage.getItem('usuario_id')) {
    return null;
  }

  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route exact path="/Dashboard">
          <Dashboard />
        </Route>

        <Route exact path="/Carteiras">
          <Carteiras />
        </Route>

        <Route exact path="/Despesas">
          <Despesas />
        </Route>

        <Route exact path="/">
          <Redirect to="/Dashboard" />
        </Route>
      </IonRouterOutlet>

      <IonTabBar slot="bottom">
        <IonTabButton tab="dashboard" href="/Dashboard">
          <IonIcon icon={homeOutline} />
          <IonLabel>Dashboard</IonLabel>
        </IonTabButton>

        <IonTabButton tab="carteiras" href="/Carteiras">
          <IonIcon icon={walletOutline} />
          <IonLabel>Carteiras</IonLabel>
        </IonTabButton>

        <IonTabButton tab="despesas" href="/Despesas">
          <IonIcon icon={cashOutline} />
          <IonLabel>Despesas</IonLabel>
        </IonTabButton>
        <IonTabButton tab="sair" onClick={handleLogout}>
        <IonIcon icon={logOutOutline}/>
        <IonLabel>Sair</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem('usuario_id')
  );

  useEffect(() => {
    const checarLogin = () => {
      setIsAuthenticated(!!localStorage.getItem('usuario_id'));
    };

    window.addEventListener('storage', checarLogin);
    return () => window.removeEventListener('storage', checarLogin);
  }, []);

  return (
    <IonApp>
      <IonReactRouter>
        <Switch>
        <Route exact path="/Login">
          <Login onLoginSuccess={() => setIsAuthenticated(true)} />
        </Route>
        <Route exact path="/Cadastro">
          <Cadastro />
        </Route>
        <Route path="/">
          {isAuthenticated ? (
            <PrivateTabs onLogout={() => setIsAuthenticated(false)} />
          ) : (
            <Redirect to="/Login" />
          )}
        </Route>
        </Switch>
      </IonReactRouter>
    </IonApp>
  );
}

export default App;
