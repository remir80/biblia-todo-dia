import {Component, ErrorInfo, ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {hasError: false};

  static getDerivedStateFromError(): State {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App error boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100svh] bg-[#F6F8F9] dark:bg-[#091820] text-[#013446] dark:text-[#F0F4F6] flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="font-editorial text-3xl font-semibold">Algo deu errado</h1>
          <p className="text-sm text-[#4D6D79] dark:text-[#9AB1BC] max-w-sm">
            Não foi possível concluir a operação. Recarregue a página para tentar novamente.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] px-6 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Recarregar aplicativo
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
