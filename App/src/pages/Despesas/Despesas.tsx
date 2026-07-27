import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  IonDatetime,
  IonSpinner,
  IonAlert,
  useIonViewWillEnter,
} from '@ionic/react';

import { createOutline, trashOutline } from 'ionicons/icons';
import { useEffect, useState } from 'react';

import { carteiraService } from '../../services/cateiraService';
import { despesaService } from '../../services/despesasService';
import { Carteira } from '../../types/Carteira';
import { Despesa } from '../../types/Despesa';

type DespesaForm = {
  tipo: 'Entrada' | 'Saida';
  categoria: string;
  descricao: string;
  valor: string;
  data_lancamento: string;
};

const Despesas: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const [carteiras, setCarteiras] = useState<Carteira[]>([]);
  const [carteiraSelecionada, setCarteiraSelecionada] = useState<number | null>(null);

  const [despesas, setDespesas] = useState<Despesa[]>([]);

  const [formDespesa, setFormDespesa] = useState<DespesaForm>({
    tipo: 'Saida',
    categoria: '',
    descricao: '',
    valor: '',
    data_lancamento: new Date().toISOString(),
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

  const carregarDespesas = async () => {
    if (!carteiraSelecionada) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await despesaService.listar(carteiraSelecionada);
      setDespesas(data.data);
    } catch (error) {
      console.error('Erro ao carregar despesas', error);
      setAlertMessage('Erro ao carregar lançamentos');
      setShowAlert(true);
    } finally {
      setLoading(false);
    }
  };

  useIonViewWillEnter(() => {
    carregarCarteiras();
  }, []);

  useEffect(() => {
    if (carteiraSelecionada) {
      carregarDespesas();
    }
  }, [carteiraSelecionada]);

  const editarDespesa = (despesa: Despesa) => {
    setFormDespesa({
      tipo: despesa.tipo,
      categoria: despesa.categoria,
      descricao: despesa.descricao,
      valor: String(despesa.valor),
      data_lancamento: despesa.data_lancamento,
    });
    setEditandoId(despesa.id);
    setShowModal(true);
  };

  const excluirDespesa = async (id: number) => {
    try {
      await despesaService.excluir(id);
      await carregarDespesas();
      setAlertMessage('Lançamento excluído com sucesso');
      setShowAlert(true);
    } catch (error) {
      console.error('Erro ao excluir despesa', error);
      setAlertMessage('Erro ao excluir lançamento');
      setShowAlert(true);
    }
  };

  const salvarLancamento = async () => {
    if (
      !formDespesa.descricao.trim() ||
      !formDespesa.categoria.trim() ||
      !formDespesa.valor ||
      !carteiraSelecionada
    ) {
      setAlertMessage('Preencha todos os campos');
      setShowAlert(true);
      return;
    }

    const usuarioId = localStorage.getItem('usuario_id');
    const dataLancamento = formDespesa.data_lancamento.slice(0, 10);

    try {
      if (editandoId !== null) {
        await despesaService.atualizar(editandoId, {
          tipo: formDespesa.tipo,
          descricao: formDespesa.descricao,
          categoria: formDespesa.categoria,
          valor: Number(formDespesa.valor),
          data_lancamento: dataLancamento,
        });
      } else {
        await despesaService.criar({
          tipo: formDespesa.tipo,
          descricao: formDespesa.descricao,
          categoria: formDespesa.categoria,
          valor: Number(formDespesa.valor),
          data_lancamento: dataLancamento,
          id_criador: Number(usuarioId) || 1,
          Id_carteira: carteiraSelecionada,
        });
      }

      setFormDespesa({
        tipo: 'Saida',
        categoria: '',
        descricao: '',
        valor: '',
        data_lancamento: new Date().toISOString(),
      });

      setEditandoId(null);
      setShowModal(false);
      await carregarDespesas();
    } catch (error) {
      console.error('Erro ao salvar lançamento', error);
      setAlertMessage('Erro ao salvar lançamento');
      setShowAlert(true);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Despesas</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {carteiras.length > 0 ? (
          <>
            <IonSelect
              label="Selecione a Carteira"
              labelPlacement="stacked"
              value={carteiraSelecionada}
              onIonChange={(e) => {
              console.log('Usuário selecionou:', e.detail.value);
              setCarteiraSelecionada(e.detail.value)}}
              className="ion-margin-bottom"
            >
              {carteiras.map((carteira) => (
                <IonSelectOption key={carteira.id} value={carteira.id}>
                  {carteira.nome}
                </IonSelectOption>
              ))}
            </IonSelect>

            <IonButton
              expand="block"
              onClick={() => {
                setEditandoId(null);
                setFormDespesa({
                  tipo: 'Saida',
                  categoria: '',
                  descricao: '',
                  valor: '',
                  data_lancamento: new Date().toISOString(),
                });
                setShowModal(true);
              }}
            >
              Novo Lançamento
            </IonButton>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <IonSpinner />
              </div>
            ) : (
              <IonList>
                {despesas.length === 0 ? (
                  <IonItem>
                    <IonLabel style={{ textAlign: 'center' }}>
                      Nenhum lançamento encontrado
                    </IonLabel>
                  </IonItem>
                ) : (
                    despesas.map((despesa) => (
                    <IonItem key={despesa.id}>
                      <IonLabel>
                        <h2>{despesa.descricao}</h2>
                        <p>Tipo: {despesa.tipo}</p>
                        <p>Categoria: {despesa.categoria}</p>
                        <p style={{ 
                          color: despesa.tipo === 'Entrada' 
                            ? 'var(--ion-color-success)' 
                            : 'var(--ion-color-danger)'
                        }}>
                          Valor: {moeda(despesa.valor)}
                        </p>
                        <p>Data: {new Date(despesa.data_lancamento).toLocaleDateString('pt-BR')}</p>
                      </IonLabel>

                      <div
                        slot="end"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <IonButton
                          fill="clear"
                          onClick={() => editarDespesa(despesa)}
                        >
                          <IonIcon icon={createOutline} />
                        </IonButton>

                        <IonButton
                          fill="clear"
                          color="danger"
                          onClick={() => excluirDespesa(despesa.id)}
                        >
                          <IonIcon icon={trashOutline} />
                        </IonButton>
                      </div>
                    </IonItem>
                  ))
                )}
              </IonList>
            )}
          </>
        ) : (
          !loading && (
            <p style={{ textAlign: 'center', color: 'var(--ion-color-medium)' }}>
              Nenhuma carteira encontrada. Crie uma carteira primeiro.
            </p>
          )
        )}
      </IonContent>

      <IonModal
        isOpen={showModal}
        onDidDismiss={() => {
          setShowModal(false);
          setEditandoId(null);
        }}
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>{editandoId ? 'Editar Lançamento' : 'Novo Lançamento'}</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent className="ion-padding">
          <IonSelect
            label="Tipo"
            labelPlacement="stacked"
            value={formDespesa.tipo}
            onIonChange={(e) =>
              setFormDespesa((prev) => ({
                ...prev,
                tipo: e.detail.value,
              }))
            }
          >
            <IonSelectOption value="Entrada">
              Entrada
            </IonSelectOption>

            <IonSelectOption value="Saida">
              Saída
            </IonSelectOption>
          </IonSelect>

          <IonInput
            label="Descrição"
            labelPlacement="stacked"
            placeholder="Descrição"
            value={formDespesa.descricao}
            onIonInput={(e) =>
              setFormDespesa((prev) => ({
                ...prev,
                descricao: e.detail.value ?? '',
              }))
            }
          />

          <IonInput
            label="Categoria"
            labelPlacement="stacked"
            placeholder="Categoria"
            value={formDespesa.categoria}
            onIonInput={(e) =>
              setFormDespesa((prev) => ({
                ...prev,
                categoria: e.detail.value ?? '',
              }))
            }
          />

          <IonInput
            type="number"
            label="Valor"
            labelPlacement="stacked"
            placeholder="0,00"
            value={formDespesa.valor}
            onIonInput={(e) =>
              setFormDespesa((prev) => ({
                ...prev,
                valor: e.detail.value ?? '',
              }))
            }
          />

          <IonDatetime
            presentation="date"
            value={formDespesa.data_lancamento}
            onIonChange={(e) =>
              setFormDespesa((prev) => ({
                ...prev,
                data_lancamento: String(e.detail.value),
              }))
            }
          />

          <IonButton
            expand="block"
            className="ion-margin-top"
            onClick={salvarLancamento}
          >
            Salvar
          </IonButton>

          <IonButton
            expand="block"
            fill="outline"
            onClick={() => {
              setShowModal(false);
              setEditandoId(null);
            }}
          >
            Cancelar
          </IonButton>
        </IonContent>
      </IonModal>

      <IonAlert
        isOpen={showAlert}
        message={alertMessage}
        buttons={[{ text: 'OK', handler: () => setShowAlert(false) }]}
        onDidDismiss={() => setShowAlert(false)}
      />
    </IonPage>
  );
};

export default Despesas;
