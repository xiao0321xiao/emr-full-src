export interface ConsentSectionTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function ConsentSectionTitle({
  children,
  className = '',
}: ConsentSectionTitleProps) {
  return (
    <div
      className={className}
      style={{
        fontSize: '14px',
        fontWeight: 400,
        letterSpacing: 0,
        display: 'inline-block',
        borderLeft: '3px solid #2b6cb0',
        paddingLeft: '8px',
        margin: '10px 0 4px 0',
        color: '#1a202c',
        fontFamily: 'SimSun, 宋体, serif',
        lineHeight: 1.4,
      }}
    >
      {children}
    </div>
  );
}

export default ConsentSectionTitle;
