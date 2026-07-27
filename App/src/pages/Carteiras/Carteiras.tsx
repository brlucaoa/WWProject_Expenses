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
} from '@ionic/react';

import { createOutline, trashOutline } from 'ionicons/icons';
import { useEffect, useState } from 'react';

import { carteiraService } from '../../services/cateiraService';
import { Carteira } from '../../types/Carteira';

type CarteiraForm = {
  nome: string;
  tipo: 'Comum';
  situacao: 'Ativa' | 'Inativa';
};

const Carteiras: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [carteiras, setCarteiras] = useState<Carteira[]>([]);

  const [formCarteira, setFormCarteira] =
    useState<CarteiraForm>({
      nome: '',
      tipo: 'Comum',
      situacao: 'Ativa',
    });

  const moeda = (valor: number) =>
    Number(valor).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

  const carregarCarteiras = async () => {
    try {
      const data =
        await carteiraService.listar();

      setCarteiras(data);
    } catch (error) {
      console.error(
        'Erro ao carregar carteiras',
        error
      );
    }
  };

  useEffect(() => {
    carregarCarteiras();
  }, []);

  const excluirCarteira = async (
    id: number
  ) => {
    try {
      await carteiraService.excluir(id);

      await carregarCarteiras();
    } catch (error) {
      console.error(
        'Erro ao excluir carteira',
        error
      );
    }
  };

  const editarCarteira = (
    carteira: Carteira
  ) => {
    setFormCarteira({
      nome: carteira.nome,
      tipo: carteira.TipoCarteira,
      situacao: carteira.situacao,
    });

    setEditandoId(carteira.id);
    setShowModal(true);
  };

  const salvarCarteira = async () => {
    try {
      if (!formCarteira.nome.trim()) {
        return;
      }

      if (editandoId !== null) {
        await carteiraService.atualizar(
          editandoId,
          {
            nome: formCarteira.nome,
            TipoCarteira: formCarteira.tipo,
            situacao: formCarteira.situacao,
          }
        );
      } else {
        const usuarioId = localStorage.getItem('usuario_id');
        await carteiraService.criar({
          nome: formCarteira.nome,
          TipoCarteira: formCarteira.tipo,
          situacao: formCarteira.situacao,
          saldo: 0,
          id_usuario_criador: Number(usuarioId) || 1,
        });
      }

      await carregarCarteiras();

      setFormCarteira({
        nome: '',
        tipo: 'Comum',
        situacao: 'Ativa',
      });

      setEditandoId(null);
      setShowModal(false);
    } catch (error) {
      console.error(
        'Erro ao salvar carteira',
        error
      );
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Carteiras</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonButton
          expand="block"
          onClick={() => {
            setEditandoId(null);

            setFormCarteira({
              nome: '',
              tipo: 'Comum',
              situacao: 'Ativa',
            });

            setShowModal(true);
          }}
        >
          Nova Carteira
        </IonButton>

        <IonList>
          {carteiras.map((carteira) => (
            <IonItem key={carteira.id}>
              <IonLabel>
                <h2>{carteira.nome}</h2>

                <p>
                  Tipo:{' '}
                  {carteira.TipoCarteira}
                </p>

                <p>
                  Situação:{' '}
                  {carteira.situacao}
                </p>

                <p>
                  Saldo:{' '}
                  {moeda(carteira.saldo)}
                </p>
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
                  onClick={() =>
                    editarCarteira(
                      carteira
                    )
                  }
                >
                  <IonIcon
                    icon={createOutline}
                  />
                </IonButton>

                <IonButton
                  fill="clear"
                  color="danger"
                  onClick={() =>
                    excluirCarteira(
                      carteira.id
                    )
                  }
                >
                  <IonIcon
                    icon={trashOutline}
                  />
                </IonButton>
              </div>
            </IonItem>
          ))}
        </IonList>

        <IonModal
          isOpen={showModal}
          onDidDismiss={() =>
            setShowModal(false)
          }
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle>
                {editandoId
                  ? 'Editar Carteira'
                  : 'Nova Carteira'}
              </IonTitle>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding">
            <IonInput
              label="Nome"
              labelPlacement="stacked"
              value={formCarteira.nome}
              onIonInput={(e) =>
                setFormCarteira(
                  (prev) => ({
                    ...prev,
                    nome:
                      e.detail.value ??
                      '',
                  })
                )
              }
            />

            <IonSelect
              label="Tipo"
              labelPlacement="stacked"
              value={formCarteira.tipo}
              onIonChange={(e) =>
                setFormCarteira(
                  (prev) => ({
                    ...prev,
                    tipo: e.detail.value,
                  })
                )
              }
            >
              <IonSelectOption value="Comum">
                Comum
              </IonSelectOption>
            </IonSelect>

            <IonSelect
              label="Situação"
              labelPlacement="stacked"
              value={formCarteira.situacao}
              onIonChange={(e) =>
                setFormCarteira(
                  (prev) => ({
                    ...prev,
                    situacao:
                      e.detail.value,
                  })
                )
              }
            >
              <IonSelectOption value="Ativa">
                Ativa
              </IonSelectOption>

              <IonSelectOption value="Inativa">
                Inativa
              </IonSelectOption>
            </IonSelect>

            <IonButton
              expand="block"
              className="ion-margin-top"
              onClick={
                salvarCarteira
              }
            >
              {editandoId
                ? 'Atualizar'
                : 'Salvar'}
            </IonButton>

            <IonButton
              expand="block"
              fill="outline"
              onClick={() =>
                setShowModal(false)
              }
            >
              Cancelar
            </IonButton>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Carteiras;