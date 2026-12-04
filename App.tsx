
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
} from 'react-native';
type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const depensesInitiales: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(depensesInitiales);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');

  const [prochainId, setProchainId] = useState(5);
  const [idModification, setIdModification] = useState<number | null>(null);
  const [filtreCategorie, setFiltreCategorie] =
    useState<Categorie | 'Toutes'>('Toutes');
  const ajouterDepense = () => {
    const nom = libelle.trim();
    const valeur = Number(montant.replace(',', '.'));

    if (nom === '') {
      setErreur('Veuillez saisir un libellé.');
      return;
    }

    if (
      montant.trim() === '' ||
      !Number.isFinite(valeur) ||
      valeur <= 0
    ) {
      setErreur('Veuillez saisir un montant valide.');
      return;
    }

    if (!/^\d+([.,]\d{1,2})?$/.test(montant.trim())) {
      setErreur('Maximum deux chiffres après la virgule.');
      return;
    }

    const nouvelleDepense: Depense = {
      id: prochainId,
      libelle: nom,
      montant: valeur,
      categorie: categorie,
      validee: false,
    };

    setDepenses([...depenses, nouvelleDepense]);
    setProchainId(prochainId + 1);

    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };
  const nombreDepenses = depenses.length;

  const totalDepenses = depenses.reduce(
    (total, depense) => total + depense.montant,
    0
  );

  const totalValide = depenses
    .filter(depense => depense.validee)
    .reduce((total, depense) => total + depense.montant, 0);

  const totalAttente = depenses
    .filter(depense => !depense.validee)
    .reduce((total, depense) => total + depense.montant, 0);

  const budget = 200;
  const budgetRestant = budget - totalDepenses;

  const changerStatut = (id: number) => {
    setDepenses(
      depenses.map(depense =>
        depense.id === id
          ? { ...depense, validee: !depense.validee }
          : depense
      )
    );
  };

  const supprimerDepense = (id: number) => {
    setDepenses(
      depenses.filter(depense => depense.id !== id)
    );
  };
  const preparerModification = (depense: Depense) => {
    setIdModification(depense.id);
    setLibelle(depense.libelle);
    setMontant(depense.montant.toString());
    setCategorie(depense.categorie);
    setErreur('');
  };
  const enregistrerModification = () => {
    const nom = libelle.trim();
    const valeur = Number(montant.replace(',', '.'));
    if (nom === '') {
      setErreur('Veuillez saisir un libellé.');
      return;
    }
    if (
      montant.trim() === '' ||
      !Number.isFinite(valeur) ||
      valeur <= 0
    ) {
      setErreur('Veuillez saisir un montant valide.');
      return;
    }
    if (!/^\d+([.,]\d{1,2})?$/.test(montant.trim())) {
      setErreur('Maximum deux chiffres après la virgule.');
      return;
    }
    setDepenses(
      depenses.map(depense =>
        depense.id === idModification
          ? {...depense,libelle: nom,montant: valeur,categorie: categorie,}
          : depense
      )
    );
    setIdModification(null);
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };
  const annulerModification = () => {
    setIdModification(null);
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  const depensesFiltrees = depenses.filter(depense =>
    filtreCategorie === 'Toutes' ||
    depense.categorie === filtreCategorie
  );

  return (
    <View style={styles.container}>

      <Text style={styles.titre}>CampusBudget</Text>

      <Text style={styles.sousTitre}>
        Mes dépenses étudiantes
      </Text>

      <Text style={styles.section}>Mes statistiques</Text>

      <Text style={styles.stat}>
        Nombre de dépenses : {nombreDepenses}
      </Text>

      <Text style={styles.stat}>
        Montant total : {totalDepenses} MAD
      </Text>

      <Text style={styles.stat}>
        Montant validé : {totalValide} MAD
      </Text>

      <Text style={styles.stat}>
        Montant en attente : {totalAttente} MAD
      </Text>

      <Text style={styles.stat}>
        Budget : {budget} MAD
      </Text>

      <Text style={styles.stat}>
        Budget restant : {budgetRestant} MAD
      </Text>

      {budgetRestant < 0 && (
        <Text style={styles.erreur}>
          Budget dépassé de {Math.abs(budgetRestant)} MAD
        </Text>
      )}

      <Text style={styles.section}>
        {idModification === null
          ? 'Ajouter une dépense'
          : 'Modifier une dépense'}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Libellé de la dépense"
        value={libelle}
        onChangeText={setLibelle}
      />

      <TextInput
        style={styles.input}
        placeholder="Montant en MAD"
        value={montant}
        onChangeText={setMontant}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>
        Choisir une catégorie :
      </Text>

      <View style={styles.boutons}>
        <Button
          title="Cours"
          onPress={() => setCategorie('Cours')}
        />

        <Button
          title="Transport"
          onPress={() => setCategorie('Transport')}
        />

        <Button
          title="Vie"
          onPress={() => setCategorie('Vie')}
        />
      </View>

      <Text style={styles.label}>
        Catégorie choisie : {categorie}
      </Text>

      {idModification === null ? (
        <Button
          title="Ajouter"
          onPress={ajouterDepense}
        />
      ) : (
        <View style={styles.boutons}>
          <Button
            title="Enregistrer les modifications"
            onPress={enregistrerModification}
          />
          <Button
            title="Annuler"
            onPress={annulerModification}
          />
        </View>
      )}

      <Text style={styles.erreur}>
        {erreur}
      </Text>

      <Text style={styles.section}>
        Filtrer les dépenses
      </Text>
      <View style={styles.boutons}>
        <Button
          title="Toutes"
          onPress={() => setFiltreCategorie('Toutes')}
        />
        <Button
          title="Cours"
          onPress={() => setFiltreCategorie('Cours')}
        />
        <Button
          title="Transport"
          onPress={() => setFiltreCategorie('Transport')}
        />
        <Button
          title="Vie"
          onPress={() => setFiltreCategorie('Vie')}
        />
      </View>
      <Text style={styles.section}>
        Liste des dépenses
      </Text>

      <FlatList
        data={depensesFiltrees}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.carte}>

            <Text style={styles.nom}>
              {item.libelle} : {item.montant} MAD
            </Text>

            <Text style={styles.info}>
              {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
            </Text>

            <Button
              title={item.validee ? 'Annuler validation' : 'Valider'}
              onPress={() => changerStatut(item.id)}
            />

            <Button
              title="Supprimer"
              color="red"
              onPress={() => supprimerDepense(item.id)}
            />
            <Button
              title="Modifier"
              onPress={() => preparerModification(item)}
            />

          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.info}>
            Aucune dépense disponible.
          </Text>
        }
      />

      <StatusBar style="auto" />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F1F5FC',
    padding: 20,
    paddingTop: 60,
  },

  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#123C78',
    textAlign: 'center',
  },

  sousTitre: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 25,
    color: '#555',
  },

  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },

  label: {
    fontSize: 16,
    marginVertical: 10,
    fontWeight: 'bold',
  },

  boutons: {
    gap: 5,
    marginVertical: 5,
  },

  erreur: {
    color: 'red',
    marginTop: 10,
  },

  section: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#123C78',
    marginTop: 20,
    marginBottom: 10,
  },

  stat: {
    fontSize: 15,
    color: '#333',
    marginBottom: 6,
  },

  carte: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginVertical: 5,
  },

  nom: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#123C78',
  },

  info: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    marginBottom: 8,
  },

});
