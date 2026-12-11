import Link from "next/link";

// MODELO INICIAL de política de privacidade e termos de uso.
// Troque os trechos entre [COLCHETES] e peça uma revisão jurídica antes do uso comercial.

export const metadata = { title: "Termos e privacidade – TreinoJunto" };

export default function Privacidade() {
  return (
    <div className="legal">
      <Link href="/login" className="sair">← Voltar</Link>
      <h1>Termos de uso e política de privacidade</h1>
      <p>Última atualização: 4 de dezembro de 2026.</p>

      <h2>1. Quem somos</h2>
      <p>
        O TreinoJunto é uma plataforma para personal trainers acompanharem seus alunos, operada por
        [ANTÔNIO LIMA]. Contato para assuntos de privacidade: [antoniolimadevweb@gmail.com].
      </p>

      <h2>2. Quais dados tratamos</h2>
      <ul>
        <li>Do personal trainer: nome, e-mail e senha. A senha é guardada de forma protegida pelo serviço de autenticação, e nós não temos acesso a ela.</li>
        <li>Dos alunos, cadastrados pelo personal: nome, contato, objetivo, altura, avaliações físicas (peso, gordura corporal e massa muscular), treinos e observações.</li>
      </ul>
      <p>
        Parte desses dados se relaciona à saúde e à condição física das pessoas. A Lei Geral de Proteção
        de Dados (LGPD) trata esse tipo de informação como dado sensível, que exige cuidado reforçado.
      </p>

      <h2>3. Para que usamos os dados</h2>
      <p>
        Apenas para permitir que o personal gerencie seus alunos, monte treinos e acompanhe a evolução
        de cada um. Não vendemos dados e não os usamos para publicidade.
      </p>

      <h2>4. Base legal e consentimento</h2>
      <p>
        O uso da conta pelo personal se baseia na aceitação destes termos. Para os dados dos alunos, a
        base é o consentimento do próprio aluno. Ao cadastrar um aluno, o personal confirma que o
        informou e obteve a sua autorização. A plataforma registra a data dessa confirmação. O aluno
        pode revogar o consentimento a qualquer momento, pedindo ao seu personal ou a nós.
      </p>

      <h2>5. Com quem compartilhamos</h2>
      <p>
        Usamos provedores de infraestrutura para operar o serviço: o Supabase (banco de dados e
        autenticação, com servidores na região de São Paulo) e a Vercel (hospedagem do site). Eles
        tratam os dados apenas para prestar esses serviços, e a hospedagem pode processar dados em
        outros países. Os dados de um personal não são visíveis a outros personais.
      </p>

      <h2>6. Por quanto tempo guardamos</h2>
      <p>
        Enquanto a conta estiver ativa. Quando o personal exclui um aluno, os dados dele (incluindo
        avaliações e treinos) são apagados do banco de dados. Cópias de segurança, se existirem, podem
        guardar esses dados por até [5 anos].
      </p>

      <h2>7. Direitos do titular</h2>
      <p>
        Conforme a LGPD, você pode pedir confirmação do tratamento, acesso, correção, anonimização,
        exclusão e portabilidade dos seus dados, e revogar o consentimento. Para exercer esses
        direitos, fale com o seu personal ou escreva para [antoniolimadevweb@gmail.com].
      </p>

      <h2>8. Segurança</h2>
      <p>
        Cada conta só acessa os próprios dados, a conexão é criptografada e adotamos controles de acesso
        no banco de dados. Nenhum sistema é totalmente imune a falhas. Em caso de incidente relevante,
        comunicaremos as pessoas afetadas conforme a lei.
      </p>

      <h2>9. Mudanças e contato</h2>
      <p>
        Podemos atualizar este texto. A data de atualização fica no topo da página. Dúvidas:
        [antoniolimadevweb@gmail.com].
      </p>
    </div>
  );
}
