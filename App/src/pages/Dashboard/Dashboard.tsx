import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonPage,
  IonRow,
  IonTitle,
  IonToolbar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonIcon,
} from '@ionic/react';
import {
  statsChartOutline,
} from 'ionicons/icons';

import { useEffect, useState } from 'react';

import { carteiraService } from '../../services/cateiraService';
import { despesaService } from '../../services/despesasService';
import { Carteira } from '../../types/Carteira';
import '../../theme/dashboard.css';


const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [carteiras, setCarteiras] = useState<Carteira[]>([]);
  const [carteiraSelecionada, setCarteiraSelecionada] = useState<number | null>(null);

  const [resumo, setResumo] = useState({
    totalCarteiras: 0,
    totalEntradas: 0,
    totalSaidas: 0,
    saldoGlobal: 0,
  });

  const moeda = (valor: number) =>
    valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

  const carregarCarteiras = async () => {
    try {
      const data = await carteiraService.listar();
      console.log('Carteiras carregadas:', data);
      setCarteiras(data);
      if (data.length > 0) {
        setCarteiraSelecionada(data[0].id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Erro ao carregar carteiras', error);
      setLoading(false);
    }
  };

  const carregarResumo = async (carteiraId: number) => {
    setLoading(true);
    try {
      const data = await despesaService.listar(carteiraId);
      setResumo({
        totalCarteiras: carteiras.length,
        totalEntradas: data.total_entradas || 0,
        totalSaidas: data.total_saidas || 0,
        saldoGlobal: data.saldo || 0,
      });
    } catch (error) {
      console.error('Erro ao carregar resumo', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarCarteiras();
  }, []);

  useEffect(() => {
    if (carteiras.length > 0 && !carteiraSelecionada) {
      setCarteiraSelecionada(carteiras[0].id);
    }
  }, [carteiras]);

  useEffect(() => {
    if (carteiraSelecionada) {
      carregarResumo(carteiraSelecionada);
    }
  }, [carteiraSelecionada]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="dashboard-toolbar">
          <IonTitle className="dashboard-title">
                      Dashboard</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {carteiras.length > 0 ? (
          <IonSelect
            label="Selecione a Carteira"
            labelPlacement="stacked"
            value={carteiraSelecionada}
            onIonChange={(e) => setCarteiraSelecionada(e.detail.value)}
            className="ion-margin-bottom"
          >
            {carteiras.map((carteira) => (
              <IonSelectOption key={carteira.id} value={carteira.id}>
                {carteira.nome}
              </IonSelectOption>
            ))}
          </IonSelect>
        ) : (
          !loading && (
            <p style={{ textAlign: 'center', color: 'var(--ion-color-medium)' }}>
              Nenhuma carteira encontrada. Crie uma carteira primeiro.
            </p>
          )
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <IonSpinner />
          </div>
        ) : (
          <IonGrid>
            <IonRow>
              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardHeader>
                    <IonCardTitle>Carteiras</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    {resumo.totalCarteiras}
                  </IonCardContent>
                </IonCard>
              </IonCol>

              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardHeader>
                    <IonCardTitle>Entradas</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent style={{ color: 'var(--ion-color-success)' }}>
                    {moeda(resumo.totalEntradas)}
                  </IonCardContent>
                </IonCard>
              </IonCol>

              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardHeader>
                    <IonCardTitle>Saídas</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent style={{ color: 'var(--ion-color-danger)' }}>
                    {moeda(resumo.totalSaidas)}
                  </IonCardContent>
                </IonCard>
              </IonCol>

              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardHeader>
                    <IonCardTitle>Saldo</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent style={{ color: resumo.saldoGlobal >= 0 ? 'var(--ion-color-success)' : 'var(--ion-color-danger)' }}>
                    {moeda(resumo.saldoGlobal)}
                  </IonCardContent>
                </IonCard>
              </IonCol>
            </IonRow>
          </IonGrid>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
