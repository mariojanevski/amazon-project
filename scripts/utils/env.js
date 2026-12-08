const params = new URLSearchParams(window.location.search);
const requested = params.get('bugs');

if (requested === 'off' || requested === 'on') {
  localStorage.setItem('bugs', requested);
}

export const legacy = (requested || localStorage.getItem('bugs')) !== 'off';
