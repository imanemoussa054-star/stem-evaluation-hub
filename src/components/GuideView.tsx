interface GuideViewProps {
  onStartPlanning: () => void;
}

const PILLARS = [
  {
    index: '01',
    title: 'Alignement avec le cycle primaire marocain',
    text: 'Chaque fiche tient compte du niveau précis (de la 1re à la 6e année primaire), du domaine d’apprentissage et des méthodes actives préconisées : démarche d’investigation en sciences et STEM, résolution de problèmes en mathématiques, observation et structuration en langues.',
  },
  {
    index: '02',
    title: 'Formuler des difficultés précises',
    text: 'Plus vous décrivez les erreurs fréquentes constatées en classe (confusions conceptuelles, obstacles de lecture, gestes techniques), plus les rubriques Différenciation pédagogique et Remédiation proposent des pistes concrètes et immédiatement exploitables.',
  },
  {
    index: '03',
    title: 'Exploiter l’évaluation critériée',
    text: 'La section Évaluation distingue trois temps complémentaires (diagnostique, formative, sommative) et fournit des consignes prêtes à recopier au tableau. Les critères de réussite relient directement chaque objectif à un indicateur observable.',
  },
  {
    index: '04',
    title: 'Adapter et archiver en un clic',
    text: 'Une fois générée, la fiche reste entièrement modifiable en ligne : vous pouvez ajuster les durées, enrichir les traces écrites ou ajouter vos propres exercices, puis la copier, l’imprimer en format A4 propre ou la retrouver dans votre historique local.',
  },
];

const RUBRIQUES = [
  '01. Objectifs pédagogiques',
  '02. Compétences',
  '03. Matériel didactique',
  '04. Situation de départ',
  '05. Déroulement détaillé de la séance',
  '06. Activités de l’enseignant',
  '07. Activités des apprenants',
  '08. Différenciation pédagogique',
  '09. Évaluation',
  '10. Critères de réussite',
  '11. Remédiation',
];

export function GuideView({ onStartPlanning }: GuideViewProps) {
  return (
    <div className="space-y-8">
      <div className="border-b border-[#D9E5F0] pb-6">
        <h1 className="headline-balance font-display text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
          Guide pratique de conception pédagogique
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#475569]">
          Des repères simples pour préparer des séances structurées, différenciées et adaptées
          au quotidien des classes primaires au Maroc.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {PILLARS.map((pillar) => (
          <section
            key={pillar.index}
            className="rounded-xl border border-[#D9E5F0] bg-white p-6"
          >
            <p className="font-mono text-xs font-semibold tabular-nums text-[#0D9488]">
              {pillar.index}
            </p>
            <h2 className="font-display mt-2 text-lg font-bold text-[#0B2545]">
              {pillar.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">{pillar.text}</p>
          </section>
        ))}
      </div>

      <section className="rounded-xl border border-[#D9E5F0] bg-white p-6 sm:p-8">
        <h2 className="font-display text-lg font-bold text-[#0B2545]">
          Architecture standard des 11 rubriques générées
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Toutes les fiches produites respectent cet ordre afin de faciliter la lecture en classe
          et la présentation lors des visites pédagogiques.
        </p>

        <ol className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2.5 text-sm text-[#1E3A5F] sm:grid-cols-2 lg:grid-cols-3">
          {RUBRIQUES.map((rubrique) => (
            <li
              key={rubrique}
              className="border-b border-[#E6EEF6] pb-2 font-medium text-[#0B2545]"
            >
              {rubrique}
            </li>
          ))}
        </ol>

        <div className="mt-6">
          <button
            type="button"
            onClick={onStartPlanning}
            className="cursor-pointer rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545]"
          >
            Préparer une fiche pédagogique
          </button>
        </div>
      </section>
    </div>
  );
}
