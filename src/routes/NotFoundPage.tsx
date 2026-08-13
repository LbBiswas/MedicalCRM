import { Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ContentCard } from '@/components/Common/ContentCard';
import { PageContainer } from '@/components/Common/PageContainer';
import { ROUTES } from '@/constants/routes';

export function NotFoundPage() {
  return (
    <PageContainer>
      <ContentCard>
        <Stack
          alignItems="center"
          spacing={2}
          sx={{ minHeight: 320, justifyContent: 'center', textAlign: 'center' }}
        >
          <Typography component="h1" variant="h3">
            404
          </Typography>
          <Typography component="h2" variant="h5">
            Page Not Found
          </Typography>
          <Button component={RouterLink} to={ROUTES.dashboard} variant="contained">
            Go to Dashboard
          </Button>
        </Stack>
      </ContentCard>
    </PageContainer>
  );
}
