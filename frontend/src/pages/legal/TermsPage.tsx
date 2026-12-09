import { Link } from 'react-router';
import { Contact } from './Contact';
import { LegalPage } from './LegalPage';

export function TermsPage() {
  return (
    <LegalPage title="Termos de uso">
      <p>
        Estes termos valem para quem usa a Jukebox Hub, como host ou como convidado. Ao usar a
        Jukebox Hub, você concorda com eles e com a{' '}
        <Link to="/privacidade">Política de privacidade</Link>.
      </p>

      <h2>O que é a Jukebox Hub</h2>
      <p>
        Uma jukebox colaborativa e gratuita, feita como projeto pessoal de portfólio por Pablo
        Costa. Ela usa a API do Spotify, mas não é um produto do Spotify nem tem o apoio dele. Tocar
        músicas exige uma conta Spotify Premium do host, uma regra do próprio Spotify.
      </p>

      <h2>Uso permitido</h2>
      <ul>
        <li>Use a Jukebox Hub só para uso pessoal, sem fins comerciais.</li>
        <li>Não use a Jukebox Hub para fins ilegais nem para incomodar outras pessoas.</li>
        <li>
          Não modifique nem crie obras derivadas da plataforma, do serviço ou do conteúdo do
          Spotify.
        </li>
        <li>
          Não faça engenharia reversa, descompilação ou desmontagem da plataforma, do serviço ou do
          conteúdo do Spotify, no limite permitido pela lei.
        </li>
      </ul>

      <h2>Sem garantias</h2>
      <p>
        A Jukebox Hub é oferecida como está, sem garantias de qualquer tipo, e pode ficar fora do ar
        ou mudar sem aviso. Não fazemos nenhuma garantia nem declaração em nome do Spotify, e
        afastamos todas as garantias implícitas sobre a plataforma, o serviço e o conteúdo do
        Spotify, incluindo as de comercialização, adequação a um fim específico e não violação.
      </p>

      <h2>Responsabilidade</h2>
      <p>
        O responsável pela Jukebox Hub é o seu desenvolvedor, não o Spotify nem outros terceiros,
        que não têm responsabilidade sobre ela.
      </p>

      <h2>Spotify como terceiro beneficiário</h2>
      <p>
        O Spotify é terceiro beneficiário destes termos e pode exigir o cumprimento deles
        diretamente.
      </p>

      <h2>Contato</h2>
      <p>
        Dúvidas sobre estes termos: <Contact />.
      </p>
    </LegalPage>
  );
}
