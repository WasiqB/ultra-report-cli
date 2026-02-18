import { FeatureDetail } from '@/components/feature-detail';
import { loadTestResultsSync } from '@/lib/test-data-server';

interface PageProps {
  params: Promise<{
    featureName: string;
  }>;
}

export function generateStaticParams() {
  try {
    const testData = loadTestResultsSync();
    return testData.features.map((feature: any) => ({
      featureName: encodeURIComponent(feature.name),
    }));
  } catch (error) {
    console.error('Error generating static params:', error);
    return [];
  }
}

export default async function FeaturePage({ params }: PageProps) {
  const { featureName } = await params;
  const decodedName = decodeURIComponent(featureName);

  return <FeatureDetail featureName={decodedName} />;
}
