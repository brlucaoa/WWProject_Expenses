import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonIcon,
  IonAlert,
} from '@ionic/react';
import {
  personOutline,
} from 'ionicons/icons';
import { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { usuarioService } from '../../services/usuarioService';

type LoginProps = {
  onLoginSuccess: () => void;
};

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const history = useHistory();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !senha.trim()) {
      setAlertMessage('Preencha todos os campos');
      setShowAlert(true);
      return;
    }
    setLoading(true);
    try {
      const usuarios = await usuarioService.listar();
      const user = usuarios.find((u) => u.email === email);
      if (user) {
        const storedSenha = localStorage.getItem(`senha_${user.id}`);

        if (storedSenha === senha) {
          localStorage.setItem('usuario_id', String(user.id));
          localStorage.setItem('usuario_nome', user.nome);
          localStorage.setItem('usuario_email', user.email);
          localStorage.setItem('usuario_tipo', user.tipo);
          onLoginSuccess();
          history.replace('/');
        } else {
          setAlertMessage('Senha incorreta');
          setShowAlert(true);
        }
      } else {
        setAlertMessage('Email não encontrado');
        setShowAlert(true);
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      setAlertMessage('Erro ao conectar com o servidor');
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCadastro = () => {
    history.push('/Cadastro');
  };

  return (
    <IonPage>
      <IonContent className="ion-padding" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <IonIcon icon={personOutline} style={{ fontSize: '80px', color: 'var(--ion-color-primary)' }} />
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '16px' }}>
              Controle Financeiro
            </h1>
            <p style={{ color: 'var(--ion-color-medium)' }}>
              Faça login para continuar
            </p>
          </div>

          <IonList>
            <IonItem>
              <IonLabel position="stacked">Email</IonLabel>
              <IonInput
                type="email"
                placeholder="seu@email.com"
                value={email}
                onIonInput={(e) => setEmail(e.detail.value ?? '')}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Senha</IonLabel>
              <IonInput
                type="password"
                placeholder="Sua senha"
                value={senha}
                onIonInput={(e) => setSenha(e.detail.value ?? '')}
              />
            </IonItem>
          </IonList>

          <IonButton
            expand="block"
            className="ion-margin-top"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </IonButton>

          <IonButton
            expand="block"
            fill="outline"
            className="ion-margin-top"
            onClick={handleCadastro}
          >
            Criar Conta
          </IonButton>
        </div>

        <IonAlert
          isOpen={showAlert}
          message={alertMessage}
          buttons={[{ text: 'OK', handler: () => setShowAlert(false) }]}
          onDidDismiss={() => setShowAlert(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;
