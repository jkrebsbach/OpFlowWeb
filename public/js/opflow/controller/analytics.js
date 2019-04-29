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
    'text!opflow/view/analytics/tray-rationalization-template.html',
    'text!opflow/view/analytics/report-template.html'
], function(
    $,
    hbr,
    lodash,
    moment,
    chartjs,
    select2,
    analytics,
    trayRationalizationTemplate,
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

    var compiledTrayRationalization = hbr.compile(trayRationalizationTemplate);
    var compiledReportTemplate = hbr.compile(reportTemplate);
            
    var init = function() {
        var $contentAppHeading = $('#content-app-heading');

        refreshPage();
    };

    var refreshPage = function() {
        analytics.getReports(function(data) {
            $('#report-content').html(compiledReportTemplate(data));

            var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
            $trayRationalization.html(compiledTrayRationalization(data.Parameters));
            $trayRationalization.find('.select2').select2({ width: '400px' })
                .on('change', renderTrayRationalization);

            renderTrayRationalization();
        });
    };

    var renderTrayRationalization = function() {
        var specialtyId = $('.rationalization-specialty').val();
        var surgeonId = $('.rationalization-surgeon').val();
        var trayId = $('.rationalization-tray').val();

        analytics.trayRationalization(specialtyId, surgeonId, trayId, function(data) {
            var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
            
            var ctx = $trayRationalization.find('canvas')[0].getContext('2d');
            var color = Chart.helpers.color;
            var barChartData = {
                    labels: data.Trays,
                    datasets: [
                        {
                            label: 'Case Count',
                            backgroundColor: color(window.chartColors.red).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.red,
                            borderWidth: 1,
                            data: data.CaseCount
                        },
                        {
                            label: 'Max of Instrument Count',
                            backgroundColor: color(window.chartColors.blue).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.blue,
                            data: data.InstrumentCount
                        },
                        {
                            label: 'Avg of Usage Quantity',
                            backgroundColor: color(window.chartColors.green).alpha(0.5).rgbString(),
                            borderColor: window.chartColors.green,
                            data: data.UsageQuantity
                        }]
                };

            var barChart = new Chart(ctx,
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
                            display: true,
                            text: 'Chart.js Horizontal Bar Chart'
                        }
                    }
                });
        });
    };
    
    init();

    // Public API
    return {};

});