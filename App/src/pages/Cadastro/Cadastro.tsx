import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonAlert,
} from '@ionic/react';
import { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { usuarioService } from '../../services/usuarioService';

const Cadastro: React.FC = () => {
  const history = useHistory();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [contato, setContato] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCadastro = async () => {
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setAlertMessage('Preencha todos os campos obrigatórios');
      setShowAlert(true);
      return;
    }

    if (senha.length < 8) {
      setAlertMessage('A senha deve ter pelo menos 8 caracteres');
      setShowAlert(true);
      return;
    }

    setLoading(true);

    try {
      await usuarioService.criar({
        nome,
        email,
        senha,
        contato: contato || undefined,
      });

      const usuarios = await usuarioService.listar();
      const novoUsuario = usuarios.find((u) => u.email === email);

      if (novoUsuario) {
        localStorage.setItem(`senha_${novoUsuario.id}`, senha);
        localStorage.setItem('usuario_id', String(novoUsuario.id));
        localStorage.setItem('usuario_nome', novoUsuario.nome);
        localStorage.setItem('usuario_email', novoUsuario.email);
        localStorage.setItem('usuario_tipo', novoUsuario.tipo);
      }

      setAlertMessage('Conta criada com sucesso!');
      setShowAlert(true);

      setTimeout(() => {
        history.replace('/Dashboard');
      }, 1500);
    } catch (error: any) {
      console.error('Erro ao criar conta:', error);
      if (error.response?.data?.error === 'Email já cadastrado') {
        setAlertMessage('Este email já está cadastrado');
      } else {
        setAlertMessage('Erro ao criar conta. Tente novamente.');
      }
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  const handleVoltar = () => {
    history.goBack();
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', textAlign: 'center' }}>
            Criar Conta
          </h1>

          <IonList>
            <IonItem>
              <IonLabel position="stacked">Nome *</IonLabel>
              <IonInput
                type="text"
                placeholder="Seu nome completo"
                value={nome}
                onIonInput={(e) => setNome(e.detail.value ?? '')}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Email *</IonLabel>
              <IonInput
                type="email"
                placeholder="seu@email.com"
                value={email}
                onIonInput={(e) => setEmail(e.detail.value ?? '')}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Senha * (mínimo 8 caracteres)</IonLabel>
              <IonInput
                type="password"
                placeholder="Sua senha"
                value={senha}
                onIonInput={(e) => setSenha(e.detail.value ?? '')}
              />
            </IonItem>

            <IonItem>
              <IonLabel position="stacked">Contato (opcional)</IonLabel>
              <IonInput
                type="tel"
                placeholder="(11) 99999-9999"
                value={contato}
                onIonInput={(e) => setContato(e.detail.value ?? '')}
              />
            </IonItem>
          </IonList>

          <IonButton
            expand="block"
            className="ion-margin-top"
            onClick={handleCadastro}
            disabled={loading}
          >
            {loading ? 'Criando...' : 'Criar Conta'}
          </IonButton>

          <IonButton
            expand="block"
            fill="outline"
            className="ion-margin-top"
            onClick={handleVoltar}
          >
            Voltar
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

export default Cadastro;
