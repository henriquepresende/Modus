import { Wallet, Calendar, Users, Zap } from 'lucide-react';
import './css/ProjectIndicators.css';

export function ProjectIndicators() {
    return (
        <div className="indicators-container">
            
            {/* --- TOP CARDS GRID --- */}
            <div className="ind-top-grid">
                
                {/* 1. Orçamento */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>ORÇAMENTO</span>
                        <div className="ind-icon-wrapper"><Wallet size={16} color="#2F5597" /></div>
                    </div>
                    <h2 className="ind-value">R$ 4.500,00</h2>
                    <div className="ind-progress-bg">
                        <div className="ind-progress-fill" style={{ width: '72%' }}></div>
                    </div>
                    <span className="ind-subtitle">72% consumido</span>
                </div>

                {/* 2. Cronograma */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>CRONOGRAMA</span>
                        <div className="ind-icon-wrapper"><Calendar size={16} color="#2F5597" /></div>
                    </div>
                    <h2 className="ind-value">No Prazo</h2>
                    <div className="ind-tag ind-tag-success">
                        <div className="ind-dot"></div> SAUDÁVEL
                    </div>
                </div>

                {/* 3. Recursos */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>RECURSOS</span>
                        <div className="ind-icon-wrapper"><Users size={16} color="#2F5597" /></div>
                    </div>
                    <h2 className="ind-value">4 Arquitetos</h2>
                    <div className="ind-avatars">
                        <img src="https://github.com/shadcn.png" alt="Arq 1" />
                        <img src="https://github.com/shadcn.png" alt="Arq 2" />
                        <img src="https://github.com/shadcn.png" alt="Arq 3" />
                        <div className="ind-av-badge">+1</div>
                    </div>
                </div>

                {/* 4. Eficiência */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>EFICIÊNCIA</span>
                        <div className="ind-icon-wrapper"><Zap size={16} color="#2F5597" /></div>
                    </div>
                    <h2 className="ind-value">94%</h2>
                    <span className="ind-subtitle">Produtividade da equipe<br/>em alta</span>
                </div>

            </div>

            {/* --- CHARTS GRID --- */}
            <div className="ind-charts-grid">
                
                {/* Gráfico de Barras */}
                <div className="ind-chart-card ind-bars-card">
                    <div className="ind-chart-header">
                        <h3>DISTRIBUIÇÃO DE HORAS POR ETAPA</h3>
                        <div className="ind-legend">
                            <div className="ind-leg-item"><div className="ind-leg-color" style={{background: '#3B6aa0'}}></div> Realizado</div>
                            <div className="ind-leg-item"><div className="ind-leg-color" style={{background: '#EAEFF4'}}></div> Previsto</div>
                        </div>
                    </div>

                    <div className="ind-bar-list">
                        <div className="ind-bar-item">
                            <div className="ind-bar-label">LEVANTAMENTO <span>120H</span></div>
                            <div className="ind-bar-track">
                                <div className="ind-bar-fill" style={{ width: '65%' }}></div>
                            </div>
                        </div>
                        <div className="ind-bar-item">
                            <div className="ind-bar-label">BRIEFING <span>85H</span></div>
                            <div className="ind-bar-track">
                                <div className="ind-bar-fill" style={{ width: '45%' }}></div>
                            </div>
                        </div>
                        <div className="ind-bar-item">
                            <div className="ind-bar-label">ANTEPROJETO <span>210H</span></div>
                            <div className="ind-bar-track">
                                <div className="ind-bar-fill" style={{ width: '85%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Gráfico de Rosca (Donut) */}
                <div className="ind-chart-card ind-donut-card">
                    <h3>STATUS GERAL</h3>
                    <div className="ind-donut-wrapper">
                        {/* O gráfico é feito via CSS conic-gradient */}
                        <div className="ind-donut-chart" style={{ background: `conic-gradient(#3B6aa0 0% 68%, #Dbe2ea 68% 100%)` }}>
                            <div className="ind-donut-inner">
                                <h2>68%</h2>
                                <span>CONCLUÍDO</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}