import { ForgotForm } from './ForgotForm';

export default async function ForgotPage({ searchParams }: PageProps<'/admin/forgot'>) {
  const { expired } = await searchParams;
  return <ForgotForm expired={expired === '1'} />;
}
