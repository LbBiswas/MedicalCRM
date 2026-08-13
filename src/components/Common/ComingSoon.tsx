import ConstructionIcon from '@mui/icons-material/Construction';
import { Stack, Typography } from '@mui/material';
import { PageContainer } from '@/components/Common/PageContainer';
import { ContentCard } from '@/components/Common/ContentCard';

interface ComingSoonProps {
  readonly title: string;
}

export function ComingSoon({ title }: ComingSoonProps) {
  return (
    <PageContainer>
      <ContentCard>
        <Stack
          alignItems="center"
          spacing={2}
          sx={{ minHeight: 320, justifyContent: 'center', textAlign: 'center' }}
        >
          <ConstructionIcon color="primary" fontSize="large" />
          <Typography component="h1" variant="h4">
            {title}
          </Typography>
          <Typography color="text.secondary" variant="body1">
            Coming Soon
          </Typography>
        </Stack>
      </ContentCard>
    </PageContainer>
  );
}
