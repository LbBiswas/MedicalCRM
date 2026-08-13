import { Stack, Typography } from '@mui/material';

interface PageHeaderProps {
  readonly title: string;
  readonly description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <Stack spacing={0.5}>
      <Typography component="h1" variant="h4">
        {title}
      </Typography>
      {description ? (
        <Typography color="text.secondary" variant="body1">
          {description}
        </Typography>
      ) : null}
    </Stack>
  );
}
