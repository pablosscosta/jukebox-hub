import { Link } from 'react-router';
import { Contact } from './Contact';
import { LegalPage } from './LegalPage';

export function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidade">
      <p>
        A Jukebox Hub é um projeto pessoal de portfólio, mantido por Pablo Costa, que é o
        responsável pelos dados descritos aqui. Ao usar a Jukebox Hub, você concorda com esta
        política e com os <Link to="/termos">Termos de uso</Link>.
      </p>

      <h2>Quais dados guardamos</h2>
      <ul>
        <li>
          <strong>Quem cria a party (host):</strong> o identificador e o nome da sua conta do
          Spotify e as chaves de acesso que o Spotify entrega no login, guardadas criptografadas.
          Não recebemos sua senha nem seu e-mail.
        </li>
        <li>
          <strong>A party:</strong> o nome que você deu, o dispositivo onde a música toca e o que
          está tocando.
        </li>
        <li>
          <strong>Convidados:</strong> o nome digitado ao entrar (opcional; sem ele, aparece
          "Convidado" e um número). Convidados não fazem login no Spotify.
        </li>
        <li>
          <strong>A fila:</strong> as músicas adicionadas (título, artista, duração e capa, vindos
          do Spotify) e quem adicionou cada uma.
        </li>
      </ul>

      <h2>Para que usamos</h2>
      <p>
        Só para fazer a jukebox funcionar: buscar músicas, montar a fila e tocar no Spotify do host.
        Não usamos os dados para anúncios, não vendemos dados e não criamos perfis.
      </p>

      <h2>Por quanto tempo</h2>
      <ul>
        <li>Uma party encerra depois de 6 horas sem atividade, ou quando o host encerra.</li>
        <li>Os dados da party, dos convidados e da fila são apagados 24 horas depois do fim.</li>
        <li>
          Os dados do host ficam até ele desconectar a conta. Se o host passar 6 meses sem usar a
          Jukebox Hub, apagamos os dados dele automaticamente. Se ele tirar o acesso pelo site do
          Spotify, apagamos na próxima vez que a Jukebox Hub tentar usar esse acesso.
        </li>
      </ul>

      <h2>Com quem compartilhamos</h2>
      <ul>
        <li>
          <strong>Spotify:</strong> as buscas e os comandos de tocar e pausar são feitos na conta do
          host, pela API do Spotify.
        </li>
        <li>
          <strong>Render:</strong> o serviço que hospeda a Jukebox Hub. Os registros técnicos do
          servidor (como endereço IP, horário e endereço das requisições) ficam com ele. Nomes e
          buscas digitados não entram nesses registros.
        </li>
      </ul>

      <h2>Cookies e armazenamento no navegador</h2>
      <p>
        Usamos um cookie temporário e criptografado só durante o login com o Spotify, apagado assim
        que o login termina. Depois disso, o navegador guarda uma chave de acesso no armazenamento
        local (localStorage), para você continuar na party se recarregar a página. Não usamos
        cookies de rastreamento nem de terceiros. Você pode apagar esses dados a qualquer momento
        nas configurações do navegador. O host também pode clicar em "Sair"; para convidados, a
        chave deixa de funcionar quando a party acaba.
      </p>

      <h2>Como desconectar e apagar seus dados</h2>
      <p>
        Na página do host, use "Desconectar Spotify": todos os seus dados na Jukebox Hub são
        apagados na hora, e uma party ativa é encerrada. Para tirar também o acesso do lado do
        Spotify, remova a Jukebox Hub em{' '}
        <a href="https://www.spotify.com/account/apps/" target="_blank" rel="noreferrer">
          spotify.com/account/apps (abre em nova aba)
        </a>
        ; nesse caso, apagamos seus dados na próxima vez que a Jukebox Hub tentar usar o acesso.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir para saber quais dados temos
        sobre você, corrigi-los ou apagá-los. Escreva para <Contact />.
      </p>
    </LegalPage>
  );
}
