/**
 * Back-end amb graphql, es pot provar amb POSTMAN o curl
 * @author sergi.grau@fje.edu
 * @version 3.0 21.11.26
 */

/**
 * @version 3.0 21.11.26
 */
fetch('/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({query: "{ salutacions }"})
  })
    .then(r => r.json())
    .then(data => console.log('dades obtingudes:', data));