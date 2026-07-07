"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const giftCards = Array.from(
    document.querySelectorAll(".gift-card")
  );

  if (giftCards.length === 0) {
    console.warn("No se encontraron tarjetas de regalo.");
    return;
  }

  const gifts = [
    {
      icon: "🍽️",
      title: "¡Premio especial!",
      message: "Cupón para invitarte una comida. tu dices jaja",
      isPrize: true
    },
    {
      icon: "😁",
      title: "Vale por...",
      message: "nada, por lesbiana jaja ntc",
      isPrize: false
    },
    {
      icon: "🥚",
      title: "Vale por...",
      message: "nada, sigue intentando jaja",
      isPrize: false
    },
    {
      icon: "✨",
      title: "Vale por...",
      message: "Un gracias y buenos días jaja",
      isPrize: false
    }
  ];

  /*
   * Mezcla los regalos para que el cupón de la comida
   * aparezca en una tarjeta distinta al recargar la página.
   */
  const shuffledGifts = shuffleArray([...gifts]);

  giftCards.forEach((card, index) => {
    const assignedGift = shuffledGifts[index];
    const cardInner = card.querySelector(".gift-card-inner");

    /*
     * Elimina transformaciones inline de versiones anteriores.
     * El giro debe quedar controlado únicamente por las clases CSS.
     */
    if (cardInner) {
      cardInner.style.removeProperty("transform");
    }

    card.classList.remove("is-open", "is-prize");
    card.removeAttribute("data-opening");
    card.setAttribute("aria-expanded", "false");

    card.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      openGift(card, assignedGift, index);
    });
  });
});

function openGift(card, gift, index) {
  if (
    card.classList.contains("is-open") ||
    card.dataset.opening === "true"
  ) {
    return;
  }

  card.dataset.opening = "true";

  const cardInner = card.querySelector(".gift-card-inner");
  const iconElement = card.querySelector(".gift-message-icon");
  const titleElement = card.querySelector(".gift-message-title");
  const messageElement = card.querySelector(".gift-message-text");

  if (
    !cardInner ||
    !iconElement ||
    !titleElement ||
    !messageElement
  ) {
    console.error(
      "La tarjeta no contiene todos los elementos necesarios."
    );

    delete card.dataset.opening;
    return;
  }

  /*
   * Primero colocamos el contenido en la misma tarjeta
   * que la persona acaba de presionar.
   */
  iconElement.textContent = gift.icon;
  titleElement.textContent = gift.title;
  messageElement.textContent = gift.message;

  card.setAttribute("aria-expanded", "true");

  card.setAttribute(
    "aria-label",
    `Regalo ${index + 1}: ${gift.title}. ${gift.message}`
  );

  if (gift.isPrize) {
    card.classList.add("is-prize");
  }

  /*
   * Asegura el estado inicial de la tarjeta antes de aplicar el giro.
   * La lectura de offsetWidth obliga al navegador a procesar ese estado.
   */
  card.classList.remove("is-open");
  void cardInner.offsetWidth;

  /*
   * La clase se añade en el mismo clic.
   * El CSS se encarga de girar únicamente esta tarjeta.
   */
  card.classList.add("is-open");

  /*
   * Liberamos el bloqueo cuando la transición ya comenzó.
   */
  window.requestAnimationFrame(() => {
    delete card.dataset.opening;
  });

  /*
   * El confeti se crea después de iniciar el giro para no retrasarlo.
   */
  if (gift.isPrize) {
    window.setTimeout(() => {
      createConfetti(card);
    }, 280);
  }
}

function shuffleArray(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1)
    );

    [items[index], items[randomIndex]] = [
      items[randomIndex],
      items[index]
    ];
  }

  return items;
}

function createConfetti(card) {
  const cardPosition = card.getBoundingClientRect();

  const centerX =
    cardPosition.left + cardPosition.width / 2;

  const centerY =
    cardPosition.top + cardPosition.height / 2;

  const colors = [
    "#fc85e1",
    "#2bd8ff",
    "#feff28",
    "#b983ff",
    "#ff8a65",
    "#ffffff"
  ];

  const pieces = 30;

  for (let index = 0; index < pieces; index += 1) {
    const confetti = document.createElement("span");

    const angle = Math.random() * Math.PI * 2;
    const distance = 70 + Math.random() * 110;

    const moveX = Math.cos(angle) * distance;
    const moveY = Math.sin(angle) * distance + 70;

    confetti.className = "gift-confetti";

    confetti.style.left = `${centerX}px`;
    confetti.style.top = `${centerY}px`;

    confetti.style.backgroundColor =
      colors[
        Math.floor(Math.random() * colors.length)
      ];

    confetti.style.setProperty(
      "--confetti-x",
      `${moveX}px`
    );

    confetti.style.setProperty(
      "--confetti-y",
      `${moveY}px`
    );

    confetti.style.setProperty(
      "--confetti-rotation",
      `${Math.random() * 720 - 360}deg`
    );

    confetti.style.animationDelay =
      `${Math.random() * 0.15}s`;

    document.body.appendChild(confetti);

    confetti.addEventListener(
      "animationend",
      () => {
        confetti.remove();
      },
      { once: true }
    );
  }
}