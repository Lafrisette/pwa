// ============================================================
//  LISTENER
// ============================================================
document.getElementById("exo1_exec").addEventListener("click", update);
document.getElementById("vendeur").addEventListener("change", liste_produits);

let is_tree;
let data_api;   // réponse de l'API, gardée pour pouvoir filtrer plus tard

update(); //lancement car sinon le selector na pas acces a lapi
// ============================================================
//  FONCTION DE LANCEMENT
// ============================================================
function update()
{
  get("https://api.github.com/repos/netbox-community/devicetype-library/git/trees/master?recursive=1", "exo1");
}

// ============================================================
//  REQUÊTE HTTP
// ============================================================
function get(url, exo)
{
  is_tree = false;

  const XHR = new XMLHttpRequest();
  XHR.exo = exo;                                    // on accroche le nom de l'exo à l'objet pour le retrouver
  XHR.overrideMimeType("application/json");
  XHR.onreadystatechange = statechange;
  XHR.open("GET", url);
  XHR.send();
}

// ============================================================
//  SUIVI DE LA REQUÊTE
// ============================================================
function statechange(event)
{
  const XHR = event.target;
  const EXO = XHR.exo;
  const PROGRESS = document.getElementById(EXO+"_progress");
  const LOGS = document.getElementById(EXO+"_logs");

  switch(XHR.readyState)
  {
    case 0:
      LOGS.innerHTML += "<li>Requête non initialisée</li>";
      PROGRESS.value = "1";
      break;
    case 1:
      LOGS.innerHTML += "<li>Connexion établie avec le serveur</li>";
      PROGRESS.value = "2";
      break;
    case 2:
      LOGS.innerHTML += "<li>Requête reçue</li>";
      is_tree = true;
      PROGRESS.value = "3";
      break;
    case 3:
      if(is_tree)
      {
        LOGS.innerHTML += "<li>Requête en cours de traitement</li>";
        is_tree = false;
      }
      PROGRESS.removeAttribute("value");
      break;
    case 4:
      LOGS.innerHTML += "<li>Requête terminée et réponse prête</li>";

      if(XHR.status == 200)
      {
        LOGS.innerHTML += "<li>Traitement local de la réponse</li>";
        PROGRESS.value = "6";

        data_api = JSON.parse(XHR.responseText);   // texte reçu -> objet JS

        remplir_vendeurs();
        liste_produits();   // affiche directement les produits du premier vendeur
      }
      else
      {
        LOGS.innerHTML += '<li class="Error">Erreur ' + XHR.status + '</li>';
        PROGRESS.value = "0";
      }
      break;
  }
}

// ============================================================
//  REMPLISSAGE DE LA LISTE DES VENDEURS
// ============================================================
function remplir_vendeurs()
{
  let vendeurs = [];

  for(const FICHIER of data_api.tree)
  {
    // Un dossier de vendeur ressemble à : device-types/Fortinet
    const PARTIES = FICHIER.path.split("/");
    if(FICHIER.type == "tree" && PARTIES[0] == "device-types" && PARTIES.length == 2)
    {
      vendeurs.push(PARTIES[1]);
    }
  }
  vendeurs.sort();

  let str = "";
  for(let i = 0; i < vendeurs.length; i++)
  {
    str += "<option value='" + vendeurs[i] + "'>" + vendeurs[i] + "</option>";
  }
  document.getElementById("vendeur").innerHTML = str;
}

// ============================================================
//  AFFICHAGE DES PRODUITS DU VENDEUR CHOISI
// ============================================================
function liste_produits()
{
  if(!data_api)   // pas encore de données : on ne fait rien
  {
    return;
  }

  const VENDEUR = document.getElementById("vendeur").value;   // vendeur sélectionné
  const UPDATE = document.getElementById("exo1_toUpdate");
  let produits = [];

  for(const FICHIER of data_api.tree)
  {
    // Une fiche ressemble à : device-types/Fortinet/FG-60F.yaml
    const PARTIES = FICHIER.path.split("/");
    if(PARTIES[0] == "device-types" && PARTIES[1] == VENDEUR && PARTIES.length == 3)
    {
      produits.push(PARTIES[2].replace(".yaml", ""));
    }
  }
  produits.sort();

  let str = "<p>" + produits.length + " produits pour " + VENDEUR + "</p><ul>";
  for(let i = 0; i < produits.length; i++)
  {
    str += "<li>" + produits[i] + "</li>";
  }
  str += "</ul>";

  UPDATE.innerHTML = str;
}
