import React from 'react';
import { Card, CardContent, Typography, Box, Button } from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  buttonText: string;
  onAction: () => void;
  color?: string;
  disabled?: boolean;
  sx?: SxProps<Theme>;
}

const QuickActionCard: React.FC<QuickActionCardProps> = ({
  title,
  description,
  icon,
  buttonText,
  onAction,
  color = '#1976d2',
  disabled = false,
  sx
}) => {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 3,
        },
        transition: 'all 0.3s ease-in-out',
        ...sx
      }}
    >
      <CardContent sx={{ flexGrow: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: '12px',
              backgroundColor: `${color}20`,
              color: color,
              mr: 2
            }}
          >
            {icon}
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography
              variant="h6"
              component="div"
              sx={{
                fontWeight: 'bold',
                color: 'text.primary',
                mb: 0.5
              }}
            >
              {title}
            </Typography>
          </Box>
        </Box>
        
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 3, flexGrow: 1 }}
        >
          {description}
        </Typography>
        
        <Button
          onClick={onAction}
          disabled={disabled}
          sx={{
            backgroundColor: color,
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '12px 24px',
            fontWeight: 600,
            textTransform: 'none',
            boxShadow: `0 4px 12px ${color}40`,
            transition: 'all 0.3s ease',
            '&:hover': {
              backgroundColor: `${color}dd`,
              transform: 'translateY(-2px)',
              boxShadow: `0 6px 16px ${color}60`
            },
            '&:disabled': {
              backgroundColor: '#ccc',
              color: 'white',
              boxShadow: 'none'
            }
          }}
          fullWidth
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
};

export default QuickActionCard;