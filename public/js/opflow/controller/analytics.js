/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'moment',
    'chartjs',
    'select2',
    'opflow/model/analytics',
    'opflow/model/cards',
    'text!opflow/view/analytics/count-summary-template.html',
    'text!opflow/view/analytics/tray-rationalization-template.html',
    'text!opflow/view/analytics/instrument-usage-template.html',
    'text!opflow/view/analytics/instrument-usage-report.html',
    'text!opflow/view/analytics/concordance-report-template.html',
    'text!opflow/view/analytics/report-template.html'
], function(
    $,
    hbr,
    lodash,
    moment,
    chartjs,
    select2,
    analytics,
    cards,
    countSummaryTemplate,
    trayRationalizationTemplate,
    instrumentUsageTemplate,
    instrumentUsageReport,
    concordanceReportTemplate,
    reportTemplate
) {
    
    window.chartColors = {
        red: 'rgb(255, 99, 132)',
        orange: 'rgb(255, 159, 64)',
        yellow: 'rgb(255, 205, 86)',
        green: 'rgb(75, 192, 192)',
        blue: 'rgb(54, 162, 235)',
        purple: 'rgb(153, 102, 255)',
        grey: 'rgb(201, 203, 207)'
    };
    
    var compiledCountSummary = hbr.compile(countSummaryTemplate);
    var compiledTrayRationalization = hbr.compile(trayRationalizationTemplate);
    var compiledInstrumentUsage = hbr.compile(instrumentUsageTemplate);
    var compiledInstrumentUsageReport = hbr.compile(instrumentUsageReport);
    var compiledConcordanceReport = hbr.compile(concordanceReportTemplate);
    var compiledReportTemplate = hbr.compile(reportTemplate);

    var countSummaryChart;
    var countSummaryByCardChart;
    var trayRationalizationChart;
    var concordanceReportChart;

    var surgeons;

    var init = function() {
        var $contentAppHeading = $('#content-app-heading');

        refreshPage();
    };

    var refreshPage = function() {
        analytics.getReports(function(data) {
            $('#report-content').html(compiledReportTemplate(data));

            surgeons = data.Parameters.Surgeons;

            renderCountSummary(data);
            renderCountSummaryByCard(data);
            renderTrayRationalization(data);
            renderInstrumentUsage(data);
            renderConcordanceReport(data);
        });
    };

    var refreshSurgeon = function(specialtyId, $surgeonSelect) {
        var specialty = $surgeonSelect.data('specialty-id');
        
        if ($(specialtyId).not(specialty).length === 0 && $(specialty).not(specialtyId).length === 0)
            return;
        
        $surgeonSelect.data('specialty-id', specialtyId);
        
        $surgeonSelect.empty();
        
        $.each(surgeons, function(idx, surgeon) {
            if (specialtyId != null && !specialtyId.includes(surgeon.SpecialtyID.toString())) {
                return true;
            }

            var surgData = new Option( surgeon.Title + ' ' + surgeon.LastName + ', ' + surgeon.FirstName, surgeon.UserID, false, false);
            $surgeonSelect.append(surgData);
        });
        
        $surgeonSelect.val('');
        $surgeonSelect.trigger('change');
    };

    var refreshCard = function(surgeonId, $cardSelect) {
        var surgeon = $cardSelect.data('surgeon-id');
        if (surgeon == surgeonId)
            return;

        $cardSelect.data('surgeon-id', surgeonId).html('');

        if (surgeonId == '') {
            var data = [{ id: '', text: 'Select surgeon' }];
            $cardSelect.select2({ 'data': data });
        } else {
            cards.search(surgeonId, null, function(data) {
                var options = _.map(data, function(el) {
                    return { id: el.CardID, text: el.CardDescription };
                });
                options.splice(0, 0, { id: '', text: 'All cards'});
                $cardSelect.select2({ data: options });
            });
        }
    };

    var renderCountSummary = function(data) {
         var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary"]');
        $countSummary.html(compiledCountSummary(data.Parameters));
        $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', renderCountSummaryData);

            var ctx = $countSummary.find('canvas')[0].getContext('2d');
            var color = Chart.helpers.color;
            var barChartData = {
                    datasets: [
                        {
                            label: 'Tray Count',
                            backgroundColor: color(window.chartColors.red).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.red,
                            borderWidth: 1
                        },
                        {
                            label: 'Card Count',
                            backgroundColor: color(window.chartColors.blue).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.blue
                        }]
                };

            countSummaryChart = new Chart(ctx,
                {
                    type: 'horizontalBar',
                    data: barChartData,
                    options: {
                        // Elements options apply to all of the options unless overridden in a dataset
                        // In this case, we are setting the border of each horizontal bar to be 2px wide
                        elements: {
                            rectangle: {
                                borderWidth: 2,
                            }
                        },
                        responsive: true,
                        legend: {
                            position: 'right',
                        },
                        title: {
                            display: false
                        }
                    }
                });
        
        renderCountSummaryData();
    };

    var renderCountSummaryData = function() {
        var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary"]');
        var specialtyId = $countSummary.find('.rationalization-specialty').val();
        var surgeonId = $countSummary.find('.rationalization-surgeon').val();
        var roomGroupId = $countSummary.find('.rationalization-room-group').val();
        var cardId = $countSummary.find('.rationalization-card').val();
        var order = $countSummary.find('.rationalization-order').val();

        refreshSurgeon(specialtyId, $countSummary.find('.rationalization-surgeon'));
        refreshCard(surgeonId, $countSummary.find('.rationalization-card'));

        analytics.countSummary(specialtyId, surgeonId, roomGroupId, cardId, order, function(data) {
            countSummaryChart.data.labels = data.Specialties;

            countSummaryChart.data.datasets[0].data = data.TrayCount;
            countSummaryChart.data.datasets[1].data = data.CardCount;

            countSummaryChart.update();
        });
    };

    var renderCountSummaryByCard = function(data) {
         var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary by Card"]');
        $countSummary.html(compiledCountSummary(data.Parameters));
        $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', renderCountSummaryByCardData);

            var ctx = $countSummary.find('canvas')[0].getContext('2d');
            var color = Chart.helpers.color;
            var barChartData = {
                    datasets: [
                        {
                            label: 'Tray Count',
                            backgroundColor: color(window.chartColors.red).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.red,
                            borderWidth: 1
                        },
                        {
                            label: 'Card Count',
                            backgroundColor: color(window.chartColors.blue).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.blue
                        }]
                };

            countSummaryByCardChart = new Chart(ctx,
                {
                    type: 'horizontalBar',
                    data: barChartData,
                    options: {
                        // Elements options apply to all of the options unless overridden in a dataset
                        // In this case, we are setting the border of each horizontal bar to be 2px wide
                        elements: {
                            rectangle: {
                                borderWidth: 2,
                            }
                        },
                        responsive: true,
                        legend: {
                            position: 'right',
                        },
                        title: {
                            display: false
                        }
                    }
                });
        
        renderCountSummaryByCardData();
    };

    var renderCountSummaryByCardData = function() {
        var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary by Card"]');
        var specialtyId = $countSummary.find('.rationalization-specialty').val();
        var surgeonId = $countSummary.find('.rationalization-surgeon').val();
        var roomGroupId = $countSummary.find('.rationalization-room-group').val();
        var cardId = $countSummary.find('.rationalization-card').val();
        var order = $countSummary.find('.rationalization-order').val();
        
        refreshSurgeon(specialtyId, $countSummary.find('.rationalization-surgeon'));
        refreshCard(surgeonId, $countSummary.find('.rationalization-card'));

        analytics.countSummaryByCard(specialtyId, surgeonId, roomGroupId, cardId, order, function(data) {
            countSummaryByCardChart.data.labels = data.Cards;

            countSummaryByCardChart.data.datasets[0].data = data.TrayCount;
            countSummaryByCardChart.data.datasets[1].data = data.CardCount;

            countSummaryByCardChart.update();
        });
    };

    var renderTrayRationalization = function(data) {
         var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
            $trayRationalization.html(compiledTrayRationalization(data.Parameters));
            $trayRationalization.find('.select2').select2({ width: '400px' })
                .on('change', renderTrayRationalizationData);

            var ctx = $trayRationalization.find('canvas')[0].getContext('2d');
            var color = Chart.helpers.color;
            var barChartData = {
                    datasets: [
                        {
                            label: 'Case Count',
                            backgroundColor: color(window.chartColors.red).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.red,
                            borderWidth: 1
                        },
                        {
                            label: 'Max of Instrument Count',
                            backgroundColor: color(window.chartColors.blue).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.blue
                        },
                        {
                            label: 'Avg of Usage Quantity',
                            backgroundColor: color(window.chartColors.green).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.green
                        },
                        {
                            label: 'Tray Opened',
                            backgroundColor: color(window.chartColors.purple).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.purple
                        }]
                };

            trayRationalizationChart = new Chart(ctx,
                {
                    type: 'horizontalBar',
                    data: barChartData,
                    options: {
                        // Elements options apply to all of the options unless overridden in a dataset
                        // In this case, we are setting the border of each horizontal bar to be 2px wide
                        elements: {
                            rectangle: {
                                borderWidth: 2,
                            }
                        },
                        responsive: true,
                        legend: {
                            position: 'right',
                        },
                        title: {
                            display: false
                        }
                    }
                });
        
        renderTrayRationalizationData();
    };

    var renderTrayRationalizationData = function() {
        var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
        var specialtyId = $trayRationalization.find('.rationalization-specialty').val();
        var surgeonId = $trayRationalization.find('.rationalization-surgeon').val();
        var trayId = $trayRationalization.find('.rationalization-tray').val();
        var order = $trayRationalization.find('.rationalization-order').val();
        
        refreshSurgeon(specialtyId, $trayRationalization.find('.rationalization-surgeon'));

        analytics.trayRationalization(specialtyId, surgeonId, trayId, order, function(data) {
            trayRationalizationChart.data.labels = data.Trays;

            trayRationalizationChart.data.datasets[0].data = data.CaseCount;
            trayRationalizationChart.data.datasets[1].data = data.InstrumentCount;
            trayRationalizationChart.data.datasets[2].data = data.UsageQuantity;
            trayRationalizationChart.data.datasets[3].data = data.TrayOpened;

            trayRationalizationChart.update();
        });
    };

    var renderInstrumentUsage = function(data) {
         var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
        $instrumentUsage.html(compiledInstrumentUsage(data.Parameters));
        $instrumentUsage.find('.select2').select2({ width: '400px' })
                .on('change', renderInstrumentUsageData);
        $instrumentUsage.on('click', '.rationalization-clear', clearInstrumentUsage);
        
        
        renderInstrumentUsageData();
    };

    var clearInstrumentUsage = function() {
        var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
        $instrumentUsage.find('select').val(null).trigger('change');
        
        renderInstrumentUsageData();
    };

    var renderInstrumentUsageData = function() {
        var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
        var specialtyId = $instrumentUsage.find('.rationalization-specialty').val();
        var surgeonId = $instrumentUsage.find('.rationalization-surgeon').val();
        var categoryId = $instrumentUsage.find('.rationalization-category').val();
        var procedureId = $instrumentUsage.find('.rationalization-procedure').val();
        var cpt = $instrumentUsage.find('.rationalization-cpt').val();
        var trayId = $instrumentUsage.find('.rationalization-tray').val();
        var order = $instrumentUsage.find('.rationalization-order').val();
        var group = $instrumentUsage.find('.rationalization-group').val();
        
        refreshSurgeon(specialtyId, $instrumentUsage.find('.rationalization-surgeon'));

        analytics.instrumentUsage(specialtyId, surgeonId, categoryId, procedureId, cpt, trayId, order, group, function(data) {
            var $report = $('#instrument-usage-report');
            $report.html(compiledInstrumentUsageReport(data));

            var maxCount = 0;
            $.each(data, function(idx, tray) {
                var maxTray = _.max(tray.QtyOpen);
                if (maxTray > maxCount)
                    maxCount = maxTray;
            });

            $.each(data, function(idx, tray) {
                var $trayUsage = $('#instrument-' + idx);
                var ctx = $trayUsage.find('canvas')[0].getContext('2d');
                var color = Chart.helpers.color;

                
                
                //instrumentUsageChart.data.datasets[0].data = tray.QtyOpen;
                //instrumentUsageChart.data.labels = tray.Instruments;

                var barChartData = {
                    labels: tray.Instruments,
                    datasets: [
                        {
                            label: 'QtyOpen',
                            data: tray.QtyOpen,
                            backgroundColor: color(window.chartColors.red).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.red,
                            borderWidth: 1
                        }]
                };

                var instrumentUsageChart = new Chart(ctx,
                    {
                        type: 'horizontalBar',
                        data: barChartData,
                        options: {
                            // Elements options apply to all of the options unless overridden in a dataset
                            // In this case, we are setting the border of each horizontal bar to be 2px wide
                            elements: {
                                rectangle: {
                                    borderWidth: 2,
                                }
                            },
                            responsive: false,
                            legend: {
                                position: 'right',
                            },
                            title: {
                                display: false
                            },
                            scales: {
                                    xAxes: [
                                        {
                                            ticks: {
                                                suggestedMax: maxCount,
                                                suggestedMin: 0
                                            }
                                        }]
                                }
                        }
                    });
                
                //instrumentUsageChart.canvas.parentNode.style.height = '128px';
                //instrumentUsageChart.canvas.parentNode.style.width = '640px';


                //instrumentUsageChart.update();
            });

        });
    };

    var renderConcordanceReport = function(data) {
         var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Concordance Report"]');
        $concordanceReport.html(compiledConcordanceReport(data.Parameters));
        $concordanceReport.find('.select2').select2({ width: '400px' })
                .on('change', renderConcordanceReportData);

        var ctx = $concordanceReport.find('canvas')[0].getContext('2d');
        
        concordanceReportChart = new Chart(ctx,
                {
                    type: 'bar',
                    options: {
                        // Elements options apply to all of the options unless overridden in a dataset
                        // In this case, we are setting the border of each horizontal bar to be 2px wide
                        elements: {
                            rectangle: {
                                borderWidth: 2,
                            }
                        },
                        responsive: true,
                        legend: {
                            position: 'right',
                        },
                        title: {
                            display: false
                        }
                    }
                });
        
        renderConcordanceReportData();
    };

    var renderConcordanceReportData = function() {
        var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Concordance Report"]');
        var specialtyId = $concordanceReport.find('.rationalization-specialty').val();
        var surgeonId = $concordanceReport.find('.rationalization-surgeon').val();
        var procedureId = $concordanceReport.find('.rationalization-procedure').val();
        var trayId = $concordanceReport.find('.rationalization-tray').val();
        var order = $concordanceReport.find('.rationalization-order').val();

        refreshSurgeon(specialtyId, $concordanceReport.find('.rationalization-surgeon'));
        
        analytics.concordanceReport(specialtyId, surgeonId, procedureId, trayId, order, function(data) {
            var color = Chart.helpers.color;

            var datasets = new Array();
            var index = 0;
            $.each(data.Surgeons, function(index, surgeon) {
                datasets.push({
                    label: surgeon.SurgeonName,
                    backgroundColor: color(random_rgba()).alpha(0.5).rgbString(),
                    borderColor: random_rgba(),
                    borderWidth: 1,
                    data: surgeon.QtyOpen
                });

                index++;
            });
            var barChartData = { datasets: datasets };

            concordanceReportChart.data = barChartData;

            concordanceReportChart.data.labels = data.Instruments;

            //concordanceReportChart.data.datasets[0].data = data.InstrumentCount;

            concordanceReportChart.update();
        });
    };

    var random_rgba = function() {
        var o = Math.round, r = Math.random, s = 255;
        return 'rgba(' + o(r() * s) + ',' + o(r() * s) + ',' + o(r() * s) + ',' + r().toFixed(1) + ')';
    };
    
    init();

    // Public API
    return {};

});