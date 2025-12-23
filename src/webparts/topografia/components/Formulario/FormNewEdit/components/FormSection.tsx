import * as React from 'react';
import { Stack, Text } from '@fluentui/react';
import styles from './FormSection.module.scss';

interface IFormSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormSection: React.FC<IFormSectionProps> = ({
  title,
  subtitle,
  children,
  className,
}) => {
  return (
    <div className={`${styles.formSection} ${className || ''}`}>
      <div className={styles.sectionHeader}>
        <Text variant="xLarge" className={styles.sectionTitle}>
          {title}
        </Text>
        {subtitle && (
          <Text variant="small" className={styles.sectionSubtitle}>
            {subtitle}
          </Text>
        )}
      </div>
      
      <div className={styles.sectionContent}>
        {children}
      </div>
    </div>
  );
};
