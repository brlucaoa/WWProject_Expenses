USE [JH]
GO

/****** Object:  View [dbo].[SUMITOMOC_PRODUCTSTOCK]    Script Date: 25/06/2026 11:05:11 ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO


--SELECT distinct * FROM dbo.SUMITOMOC_INVOICE_INVOICEITEM
--SELECT TOP 10 * FROM dbo.SUMITOMOC_PRODUCTSTOCK WHERE date_pro = '2025-01-05'

ALTER VIEW [dbo].[SUMITOMOC_PRODUCTSTOCK]

AS

WITH fabricante AS (SELECT pf.CodProdutos, MAX(pf.CodClientes) AS CodClientes
                                         FROM     dbo.TAB_ProdutosFornecedores AS pf INNER JOIN
                                                           dbo.TAB_ConfiguracaoIntegracaoFornecedoresViews AS cf ON pf.CodClientes = cf.CodClientes
                                         WHERE  (cf.Tipo = 5)
                                         GROUP BY pf.CodProdutos), produtos AS
    (SELECT DISTINCT prod.Cod, prod.Descricao, prod.UnidadeVenda, prodF.CodClientes, emp.Cod AS CodEmpresas, prod.CodProdutosGrupos, prod.NCM
     FROM      dbo.TAB_Empresas AS emp CROSS JOIN
                       dbo.TAB_Produtos AS prod INNER JOIN
                       fabricante AS prodF ON prod.Cod = prodF.CodProdutos), disponivel AS
    (SELECT Cod AS CodProdutos, CodEmpresas, ISNULL
                           ((SELECT SUM(EstoqueAtual) AS Expr1
                             FROM      dbo.TAB_ProdutosEstoque AS EST1
                             WHERE   (CodProdutos = prod.Cod) AND (CodEmpresas IN (prod.CodEmpresas)) AND (TipoEstoque = 1)), 0.00) - ISNULL
                           ((SELECT ISNULL(SUM(ITN1.Quantidade), 0) AS AFATURAR
                             FROM      dbo.TAB_OrdensServicosNewProdutos AS ITN1 INNER JOIN
                                               dbo.TAB_OrdensServicosNew AS OSN1 ON ITN1.CodOrdensServicosNew = OSN1.Cod INNER JOIN
                                               dbo.TAB_Produtos AS PROD1 ON PROD1.Cod = ITN1.CodProdutos INNER JOIN
                                               dbo.TAB_ProdutosGrupos AS GRUP1 ON GRUP1.Cod = PROD1.CodProdutosGrupos
                             WHERE   (ISNULL(GRUP1.Familia, '') <> '09') AND (ITN1.CodProdutos = prod.Cod) AND (NOT (OSN1.Situacao = 'C')) AND (OSN1.CodOrdensServicosNewStatus IN
                                                   (SELECT Cod
                                                    FROM      dbo.TAB_OrdensServicosNewStatus
                                                    WHERE   (AtualizaEstoqueDisponivel = 1))) AND (OSN1.CodEmpresas IN (prod.CodEmpresas))), 0) - ISNULL
                           ((SELECT ISNULL(SUM(IT1.Quantidade), 0) AS AFATURAR
                             FROM      dbo.TAB_PreVendaItens AS IT1 INNER JOIN
                                               dbo.TAB_PreVenda AS PV1 ON IT1.CodPreVenda = PV1.cod
                             WHERE   (IT1.CodProdutos = prod.Cod) AND (PV1.Status IN
                                                   (SELECT Cod
                                                    FROM      dbo.TAB_PreVendaConfiguradorStatus
                                                    WHERE   (Disponivel = 1))) AND (ISNULL(NULLIF (IT1.CodEmpresas, 0), PV1.CodEmpresas) IN (prod.CodEmpresas)) AND (PV1.Situacao = 'N')), 0) - ISNULL
                           ((SELECT SUM(IT1.Quantidade) AS QUANTIDADE
                             FROM      dbo.TAB_PedidosItens AS IT1 INNER JOIN
                                               dbo.TAB_Pedidos AS PED1 ON PED1.Cod = IT1.CodPedidos INNER JOIN
                                               dbo.TAB_PedidosStatus AS ST1 ON ST1.Cod = PED1.Status
                             WHERE   (IT1.CodProdutos = prod.Cod) AND (PED1.Tipo = 'V') AND (PED1.Situacao = 'N') AND (ST1.Disponivel = 1) AND (PED1.Status <> 2) AND (PED1.CodEmpresas IN (prod.CodEmpresas))) -
                           (SELECT ISNULL(SUM(ISNULL(ITN1.QuantidadeLiquida, 0)), 0) AS SALDO
                            FROM      dbo.TAB_NotasItens AS ITN1 INNER JOIN
                                              dbo.TAB_Notas AS NT1 ON NT1.Cod = ITN1.CodNotas INNER JOIN
                                              dbo.TAB_Pedidos AS PED1 ON PED1.Cod = ITN1.CodPedidos INNER JOIN
                                              dbo.TAB_PedidosStatus AS ST1 ON ST1.Cod = PED1.Status
                            WHERE   (ITN1.CodProdutos = prod.Cod) AND (PED1.Tipo = 'V') AND (PED1.Situacao = 'N') AND (ST1.Disponivel = 1) AND (PED1.Status <> 2) AND (NT1.Situacao = 'N') AND (PED1.CodEmpresas IN (prod.CodEmpresas))) +
                           (SELECT ISNULL(SUM(ISNULL(ITN1.QuantidadeLiquida, 0)), 0) AS SALDO
                            FROM      dbo.TAB_NotasItens AS ITN1 INNER JOIN
                                              dbo.TAB_Notas AS NT1 ON NT1.Cod = ITN1.CodNotas INNER JOIN
                                              dbo.TAB_PedidosItens AS ITP1 ON ITP1.Cod = ITN1.CodPedidosItensDevolucao INNER JOIN
                                              dbo.TAB_Pedidos AS PED1 ON PED1.Cod = ITP1.CodPedidos INNER JOIN
                                              dbo.TAB_PedidosStatus AS ST1 ON ST1.Cod = PED1.Status
                            WHERE   (ITN1.CodProdutos = prod.Cod) AND (ISNULL(ITN1.CodPedidosItensDevolucao, 0) > 0) AND (PED1.Tipo = 'V') AND (PED1.Situacao = 'N') AND (ST1.Disponivel = 1) AND (PED1.Status <> 2) AND (NT1.Situacao = 'N') AND 
                                              (PED1.CodEmpresas IN (prod.CodEmpresas))), 0) + ISNULL
                           ((SELECT SUM(IT1.Quantidade) AS QUANTIDADE
                             FROM      dbo.TAB_PedidosItens AS IT1 INNER JOIN
                                               dbo.TAB_Pedidos AS PED1 ON PED1.Cod = IT1.CodPedidos INNER JOIN
                                               dbo.TAB_PedidosStatus AS ST1 ON ST1.Cod = PED1.Status
                             WHERE   (IT1.CodProdutos = prod.Cod) AND (PED1.Tipo = 'C') AND (PED1.Situacao = 'N') AND (ST1.Disponivel = 1) AND (PED1.Status <> 2) AND (PED1.CodEmpresas IN (prod.CodEmpresas))) -
                           (SELECT ISNULL(SUM(ITN1.QuantidadeLiquida), 0) AS SALDO
                            FROM      dbo.TAB_NotasItens AS ITN1 INNER JOIN
                                              dbo.TAB_Notas AS NT1 ON NT1.Cod = ITN1.CodNotas INNER JOIN
                                              dbo.TAB_Pedidos AS PED1 ON PED1.Cod = ITN1.CodPedidos INNER JOIN
                                              dbo.TAB_PedidosStatus AS ST1 ON ST1.Cod = PED1.Status
                            WHERE   (ITN1.CodProdutos = prod.Cod) AND (PED1.Tipo = 'C') AND (PED1.Situacao = 'N') AND (ST1.Disponivel = 1) AND (PED1.Status <> 2) AND (NT1.Situacao = 'N') AND (PED1.CodEmpresas IN (prod.CodEmpresas))) +
                           (SELECT ISNULL(SUM(ITN1.QuantidadeLiquida), 0) AS SALDO
                            FROM      dbo.TAB_NotasItens AS ITN1 INNER JOIN
                                              dbo.TAB_Notas AS NT1 ON NT1.Cod = ITN1.CodNotas INNER JOIN
                                              dbo.TAB_PedidosItens AS ITP1 ON ITP1.Cod = ITN1.CodPedidosItensDevolucao INNER JOIN
                                              dbo.TAB_Pedidos AS PED1 ON PED1.Cod = ITP1.CodPedidos INNER JOIN
                                              dbo.TAB_PedidosStatus AS ST1 ON ST1.Cod = PED1.Status
                            WHERE   (ITN1.CodProdutos = prod.Cod) AND (ISNULL(ITN1.CodPedidosItensDevolucao, 0) > 0) AND (PED1.Tipo = 'C') AND (PED1.Situacao = 'N') AND (ST1.Disponivel = 1) AND (PED1.Status <> 2) AND (NT1.Situacao = 'N') AND 
                                              (PED1.CodEmpresas IN (prod.CodEmpresas))), 0) - ISNULL
                           ((SELECT SUM(vf.QuantidadeFutura - vf.DevolucaoFutura) - SUM(vf.RemessaFutura - vf.DevolucaoRemessaFutura) AS SaldoVendaFutura
                             FROM      dbo.TAB_ProdutosVendaCompraFutura AS vf INNER JOIN
                                               dbo.TAB_Notas AS nt ON nt.Cod = vf.CodNotas
                             WHERE   (vf.CodProdutos = prod.Cod) AND (nt.CodEmpresas IN (prod.CodEmpresas)) AND (vf.Situacao = 'N') AND (vf.Tipo = 1)), 0) + ISNULL
                           ((SELECT SUM(vf.QuantidadeFutura - vf.DevolucaoFutura) - SUM(vf.RemessaFutura - vf.DevolucaoRemessaFutura) AS SaldoVendaFutura
                             FROM      dbo.TAB_ProdutosVendaCompraFutura AS vf INNER JOIN
                                               dbo.TAB_Notas AS nt ON nt.Cod = vf.CodNotas
                             WHERE   (vf.CodProdutos = prod.Cod) AND (nt.CodEmpresas IN (prod.CodEmpresas)) AND (vf.Situacao = 'N') AND (vf.Tipo = 0)), 0) AS Disponivel
     FROM      produtos AS prod)
    SELECT codi_rev, codi_fab, codi_pro, desc_pro, ncmp_pro, unid_pro, barr_pro, cind_pro, date_pro, SUM(qtde_pro) AS qtde_pro, qtdi_pro, dven_pro, lote_pro
    FROM     (SELECT codi_rev, codi_fab, codi_pro, desc_pro, ncmp_pro, unid_pro, barr_pro, cind_pro, date_pro, qtde_pro, qtdi_pro, dven_pro, lote_pro
                      FROM      (SELECT DISTINCT 
                                                           CONVERT(varchar(20), est.CodEmpresas) AS codi_rev, CONVERT(varchar(20), prod.CodClientes) AS codi_fab, CONVERT(varchar(20), prod.Cod) AS codi_pro, CONVERT(varchar(60), prod.Descricao) AS desc_pro, CONVERT(varchar(8), prod.NCM) AS ncmp_pro, 
                                                           CONVERT(varchar(10), prod.UnidadeVenda) AS unid_pro, CONVERT(varchar(14), NULL) AS barr_pro, CONVERT(varchar(15), NULL) AS cind_pro, CONVERT(date, d.DataAtual) AS date_pro, CONVERT(numeric(18, 3), ISNULL
                                                               ((SELECT SUM(EstoqueAtual) AS Expr1
                                                                 FROM      (SELECT DISTINCT k.CodProdutos, k.Lote, ISNULL
                                                                                                          ((SELECT TOP (1) EstoqueAtual
                                                                                                            FROM      dbo.TAB_Kardex AS k1
                                                                                                            WHERE   (CodProdutos = prod.Cod) AND (Lote = k.Lote) AND (CodEmpresas = k.CodEmpresas) AND (TipoEstoque = k.TipoEstoque) AND (Data <= d.DataAtual)
                                                                                                            ORDER BY Cod DESC, Data DESC), 0) AS EstoqueAtual
                                                                                    FROM      dbo.TAB_Produtos AS prod INNER JOIN
                                                                                                      dbo.TAB_Kardex AS k ON k.CodProdutos = prod.Cod
                                                                                    WHERE   (prod.Cod = est.CodProdutos) AND (k.CodEmpresas = est.CodEmpresas) AND (k.TipoEstoque = est.TipoEstoque) AND (k.Data <= d.DataAtual)) AS Kardex), 0)) AS qtde_pro, CONVERT(numeric(18, 
                                                           3), disp.Disponivel) AS qtdi_pro, CONVERT(varchar(20), CONVERT(date, l.Validade)) AS dven_pro, CONVERT(varchar(20), NULLIF (kar.Lote, '')) AS lote_pro
                                         FROM      sumitomoChemical.FUN_DateSequence('2013-01-01 00:00:00') AS d INNER JOIN
                                                           produtos AS prod ON 1 = 1 INNER JOIN
                                                           disponivel AS disp ON disp.CodProdutos = prod.Cod AND disp.CodEmpresas = prod.CodEmpresas INNER JOIN
                                                           dbo.TAB_ProdutosEstoque AS est ON est.CodProdutos = prod.Cod AND est.CodEmpresas = prod.CodEmpresas INNER JOIN
                                                           dbo.TAB_ProdutosGrupos AS grp ON prod.CodProdutosGrupos = grp.Cod INNER JOIN
                                                           dbo.TAB_Kardex AS kar ON kar.CodProdutos = prod.Cod AND kar.CodEmpresas = prod.CodEmpresas LEFT OUTER JOIN
                                                           dbo.TAB_ProdutosLotesDetalhes AS l ON prod.Cod = l.CodProdutos AND l.Lote = kar.Lote AND l.CodEmpresas = (CASE
                                                               (SELECT TOP 1 ControlarProdutosLotesDetalhesEmpresas
                                                                FROM      TAB_ConfiguradorGeral) WHEN 1 THEN kar.CodEmpresas ELSE l.CodEmpresas END)
                                         WHERE   (est.TipoEstoque = 1) AND (ISNULL(grp.Classificacao, 0) <> 3)) AS SUMITOMOC_PRODUCTSTOCK) AS tb
    GROUP BY codi_rev, codi_fab, codi_pro, desc_pro, ncmp_pro, unid_pro, barr_pro, cind_pro, date_pro, qtde_pro, qtdi_pro, dven_pro, lote_pro
GO


