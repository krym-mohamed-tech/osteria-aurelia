import React from 'react';
import { useTranslation } from 'react-i18next';
import DishImage from '../../components/common/DishImage';

export default function AboutPage() {
  const { i18n } = useTranslation();
  const isIt = i18n.language !== 'en';

  return (
    <div className="container py-5">
      <div className="row align-items-center g-5">
        <div className="col-lg-6">
          <span className="oa-section-eyebrow">Osteria Aurelia</span>
          <h1 className="display-4 mt-2 mb-4">
            {isIt ? 'La Nostra Storia dal 1998' : 'Our Story Since 1998'}
          </h1>
          <p className="text-muted fs-5 mb-3" style={{ lineHeight: 1.8 }}>
            {isIt
              ? 'Fondata nel cuore di Via Margutta a Roma, Osteria Aurelia unisce le ricette tramandate dalle famiglie romane a una ricerca contemporanea sugli ingredienti biologici del territorio.'
              : 'Founded in the heart of Via Margutta in Rome, Osteria Aurelia blends time-honored Roman family recipes with a contemporary devotion to organic regional ingredients.'}
          </p>
          <p className="text-muted" style={{ lineHeight: 1.8 }}>
            {isIt
              ? 'Ogni mattina la nostra brigata prepara a mano tonnarelli, tagliatelle e impasti a lunga lievitazione da 48 ore, affiancati da una cantina di oltre 180 etichette italiane.'
              : 'Every morning our kitchen crafts fresh tonnarelli, tagliatelle, and 48-hour slow-fermented doughs by hand, paired with a cellar of over 180 Italian vintages.'}
          </p>
        </div>
        <div className="col-lg-6">
          <div className="rounded-4 overflow-hidden shadow-lg" style={{ aspectRatio: '4/3' }}>
            <DishImage
              src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80"
              alt="Osteria Aurelia"
              className="w-100 h-100 object-fit-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
