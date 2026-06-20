  const billInput      = document.getElementById('billInput');
  const tipSlider       = document.getElementById('tipSlider');
  const tipValueDisplay = document.getElementById('tipValueDisplay');
  const chips           = document.querySelectorAll('.chip');
  const peopleInput     = document.getElementById('peopleInput');
  const decPeopleBtn    = document.getElementById('decPeople');
  const incPeopleBtn    = document.getElementById('incPeople');
  const roundUpCheckbox = document.getElementById('roundUp');

  const outSubtotal       = document.getElementById('outSubtotal');
  const tipLineLabel      = document.getElementById('tipLineLabel');
  const outTip             = document.getElementById('outTip');
  const outTotal           = document.getElementById('outTotal');
  const outPeopleCount     = document.getElementById('outPeopleCount');
  const outTipPerPerson    = document.getElementById('outTipPerPerson');
  const outTotalPerPerson  = document.getElementById('outTotalPerPerson');
  const roundNote          = document.getElementById('roundNote');
  const stampEl            = document.getElementById('stamp');


  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }

  function readNumber(inputEl, fallback = 0) {
    const value = parseFloat(inputEl.value);
    return Number.isFinite(value) ? value : fallback;
  }

  function getStampInfo(tipPercent) {
    if (tipPercent < 10)  return { text: 'LIGHT TIP',     tone: 'muted' };
    if (tipPercent < 15)  return { text: 'FAIR TIP',      tone: 'muted' };
    if (tipPercent < 20)  return { text: 'GOOD TIP',      tone: 'warm'  };
    if (tipPercent < 25)  return { text: 'GREAT TIP',     tone: 'bold'  };
    return                       { text: 'GENEROUS TIP',  tone: 'bold'  };
  }

  let lastStampText = '';
  function updateStamp(tipPercent) {
    const { text, tone } = getStampInfo(tipPercent);
    stampEl.textContent = text;
    stampEl.className = 'stamp tone-' + tone;

    if (text !== lastStampText) {
      lastStampText = text;
      const angle = (Math.random() * 12 - 6).toFixed(1); 
      stampEl.style.setProperty('--stamp-angle', angle + 'deg');
      stampEl.classList.add('stamp-pop');
      stampEl.addEventListener('animationend', () => {
        stampEl.classList.remove('stamp-pop');
      }, { once: true });
    }
  }

  function updateCalculations() {
   
    const bill        = Math.max(0, readNumber(billInput, 0));
    const tipPercent   = Math.max(0, readNumber(tipSlider, 0));
    let people         = Math.max(1, Math.round(readNumber(peopleInput, 1)));
    peopleInput.value  = people; 

    const tipAmount        = bill * (tipPercent / 100);
    const total             = bill + tipAmount;
    const tipPerPerson      = tipAmount / people;
    let totalPerPerson      = total / people;

    
    let roundNoteText = '';
    if (roundUpCheckbox.checked) {
      const roundedUp = Math.ceil(totalPerPerson);
      if (roundedUp > totalPerPerson) {
        const extraPerPerson = roundedUp - totalPerPerson;
        const extraTotal = extraPerPerson * people;
        totalPerPerson = roundedUp;
        roundNoteText = `Rounded up from ${formatCurrency(total / people)} — adds ${formatCurrency(extraTotal)} extra tip overall`;
      }
    }

    outSubtotal.textContent      = formatCurrency(bill);
    tipLineLabel.textContent     = `Tip (${tipPercent}%)`;
    outTip.textContent           = formatCurrency(tipAmount);
    outTotal.textContent         = formatCurrency(total);
    outPeopleCount.textContent   = people;
    outTipPerPerson.textContent  = formatCurrency(tipPerPerson);
    outTotalPerPerson.textContent = formatCurrency(totalPerPerson);

    if (roundNoteText) {
      roundNote.textContent = roundNoteText;
      roundNote.hidden = false;
    } else {
      roundNote.hidden = true;
    }

    updateStamp(tipPercent);
  }

  function setTipPercent(value) {
    tipSlider.value = value;
    tipValueDisplay.textContent = value + '%';
    chips.forEach(chip => {
      const isMatch = Number(chip.dataset.tip) === Number(value);
      chip.classList.toggle('active', isMatch);
      chip.setAttribute('aria-pressed', isMatch);
    });
    updateCalculations();
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => setTipPercent(chip.dataset.tip));
  });

  tipSlider.addEventListener('input', () => {
    tipValueDisplay.textContent = tipSlider.value + '%';
    chips.forEach(chip => {
      const isMatch = Number(chip.dataset.tip) === Number(tipSlider.value);
      chip.classList.toggle('active', isMatch);
    });
    updateCalculations();
  });

  decPeopleBtn.addEventListener('click', () => {
    peopleInput.value = Math.max(1, readNumber(peopleInput, 1) - 1);
    updateCalculations();
  });
  incPeopleBtn.addEventListener('click', () => {
    peopleInput.value = readNumber(peopleInput, 1) + 1;
    updateCalculations();
  });

  [billInput, peopleInput].forEach(el => el.addEventListener('input', updateCalculations));
  roundUpCheckbox.addEventListener('change', updateCalculations);

  const resetBtn = document.getElementById('resetBtn');
  resetBtn.addEventListener('click', () => {
    billInput.value = '50.00';
    peopleInput.value = 2;
    roundUpCheckbox.checked = false;
    lastStampText = ''; 
    setTipPercent(20);  
  });

  const dateLine = document.getElementById('dateLine');
  const orderNumber = Math.floor(Math.random() * 900 + 100);
  dateLine.textContent = `${new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}  ·  ORDER #${orderNumber}`;

  updateCalculations();