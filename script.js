import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import {
  getFirestore,
  addDoc,
  collection,
  onSnapshot,
  deleteDoc, // <-- Importamos deleteDoc
  doc, // <-- Precisamos de doc para referenciar um documento específico
  updateDoc, // <-- Importamos updateDoc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Sua configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD4NKHqJ5E09HVh3d1o6ZLaoB2Rp_aTyY4",
  authDomain: "firestore-db-41c77.firebaseapp.com",
  projectId: "firestore-db-41c77",
  storageBucket: "firestore-db-41c77.firebasestorage.app",
  messagingSenderId: "904680972233",
  appId: "1:904680972233:web:8f5947f4ac239a86aed218",
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Pega referências aos elementos HTML
const form = document.querySelector("form");
const itemInput = document.getElementById("item");
const qtdInput = document.getElementById("qtd");
const itemsList = document.getElementById("items-list");

// Referências para o modal de edição
const editModal = document.getElementById("edit-modal");
const closeButton = document.querySelector(".close-button");
const editForm = document.getElementById("edit-form");
const editItemId = document.getElementById("edit-item-id");
const editItemName = document.getElementById("edit-item-name");
const editItemQtd = document.getElementById("edit-item-qtd");
const cancelEditButton = document.getElementById("cancel-edit");

// --- Funções de Operação no Firestore ---

// Função para deletar um item
async function deleteItem(id) {
  if (confirm("Tem certeza que deseja excluir este item?")) {
    // Confirmação antes de deletar
    try {
      await deleteDoc(doc(db, "item", id));
      console.log("Documento deletado com ID: ", id);
      // Não precisamos atualizar a UI aqui, o onSnapshot fará isso!
    } catch (error) {
      console.error("Erro ao deletar documento: ", error);
      alert("Ocorreu um erro ao deletar o item.");
    }
  }
}

// Função para abrir o modal de edição e preencher os dados
function openEditModal(id, name, qtd) {
  editItemId.value = id;
  editItemName.value = name;
  editItemQtd.value = qtd;
  editModal.style.display = "block"; // Mostra o modal
}

// Função para fechar o modal de edição
function closeEditModal() {
  editModal.style.display = "none"; // Esconde o modal
}

// --- Função para ESCUTAR e exibir os itens do Firestore em tempo real ---
function listenForItems() {
  onSnapshot(
    collection(db, "item"),
    (querySnapshot) => {
      itemsList.innerHTML = ""; // Limpa a lista atual

      if (querySnapshot.empty) {
        itemsList.innerHTML = "<li>Nenhum item adicionado ainda.</li>";
        return;
      }

      querySnapshot.forEach((doc) => {
        const itemData = doc.data();
        const li = document.createElement("li");

        // Adicionamos um ID único no LI para facilitar futuras interações se necessário
        // embora aqui usaremos o data-id nos botões
        li.id = `item-${doc.id}`;

        // Criamos o texto do item
        const itemText = document.createElement("span");
        itemText.textContent = `${itemData.name} (Quantidade: ${itemData.qtd})`;
        li.appendChild(itemText);

        // Botão de Editar
        const editButton = document.createElement("button");
        editButton.textContent = "Editar";
        editButton.classList.add("edit-btn"); // Adiciona uma classe para estilos
        editButton.dataset.id = doc.id; // Guarda o ID do documento no botão
        editButton.dataset.name = itemData.name; // Guarda o nome para preencher o modal
        editButton.dataset.qtd = itemData.qtd; // Guarda a qtd para preencher o modal
        li.appendChild(editButton);

        // Botão de Deletar
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Excluir";
        deleteButton.classList.add("delete-btn"); // Adiciona uma classe para estilos
        deleteButton.dataset.id = doc.id; // Guarda o ID do documento no botão
        li.appendChild(deleteButton);

        itemsList.appendChild(li);
      });
    },
    (error) => {
      console.error("Erro ao ouvir documentos: ", error);
      itemsList.innerHTML = "<li>Erro ao carregar itens em tempo real.</li>";
    }
  );
}

// --- Event Listeners Globais para Delegar Eventos de Botões ---
// Usamos delegação de eventos porque os botões são criados dinamicamente
itemsList.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const id = e.target.dataset.id;
    deleteItem(id);
  } else if (e.target.classList.contains("edit-btn")) {
    const id = e.target.dataset.id;
    const name = e.target.dataset.name;
    const qtd = e.target.dataset.qtd;
    openEditModal(id, name, qtd);
  }
});

// --- Event Listener para Adicionar Itens ---
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = itemInput.value;
  const qtd = parseInt(qtdInput.value);

  if (!name || isNaN(qtd) || qtd <= 0) {
    alert("Por favor, preencha o nome do item e uma quantidade válida.");
    return;
  }

  try {
    await addDoc(collection(db, "item"), {
      name: name,
      qtd: qtd,
      timestamp: Date.now(),
    });

    console.log("Item adicionado com sucesso!");
    itemInput.value = "";
    qtdInput.value = "";
  } catch (error) {
    console.error("Erro ao adicionar documento: ", error);
    alert(
      "Ocorreu um erro ao adicionar o item. Veja o console para mais detalhes."
    );
  }
});

// --- Event Listeners para o Modal de Edição ---
// Fechar modal pelo botão X
closeButton.addEventListener("click", closeEditModal);
// Fechar modal pelo botão Cancelar
cancelEditButton.addEventListener("click", closeEditModal);
// Fechar modal clicando fora do conteúdo
window.addEventListener("click", (event) => {
  if (event.target == editModal) {
    closeEditModal();
  }
});

// Salvar alterações do modal
editForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = editItemId.value;
  const newName = editItemName.value;
  const newQtd = parseInt(editItemQtd.value);

  if (!newName || isNaN(newQtd) || newQtd <= 0) {
    alert("Por favor, preencha o nome do item e uma quantidade válida.");
    return;
  }

  try {
    await updateDoc(doc(db, "item", id), {
      name: newName,
      qtd: newQtd,
    });
    console.log("Documento atualizado com ID: ", id);
    closeEditModal(); // Fecha o modal após salvar
  } catch (error) {
    console.error("Erro ao atualizar documento: ", error);
    alert("Ocorreu um erro ao atualizar o item.");
  }
});

// --- Chamada inicial para iniciar a escuta quando a página carregar ---
document.addEventListener("DOMContentLoaded", listenForItems);
