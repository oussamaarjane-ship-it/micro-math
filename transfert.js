/* Ancienne adresse micromath.ma : passe à micromathma.com, sur la même page, avec les profils de l'appareil.
   Ne fait rien sur les autres adresses. La suite est dans /transfert/. */
if (/^(www\.)?micromath\.ma$/.test(location.hostname))
  location.replace('https://micromathma.com/transfert/#demande=' + encodeURIComponent(location.pathname + location.search + location.hash));
