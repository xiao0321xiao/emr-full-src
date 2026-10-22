import { Construction } from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';

interface UnderConstructionPageProps {
  title: string;
  description?: string;
}

export default function UnderConstructionPage({ title, description }: UnderConstructionPageProps) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardContent className="pt-8 pb-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center">
              <Construction size={32} className="text-amber-500" />
            </div>
          </div>
          <h2 className="text-xl font-semibold text-slate-800 mb-2">{title}</h2>
          <p className="text-slate-500 text-sm">
            {description || '该功能正在建设中，敬请期待…'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
