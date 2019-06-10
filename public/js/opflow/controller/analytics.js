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
    'text!opflow/view/analytics/report-output-template.html',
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
    reportOutputTemplate,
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
    var compiledReportOutputTemplate = hbr.compile(reportOutputTemplate);
    var compiledConcordanceReport = hbr.compile(concordanceReportTemplate);
    var compiledReportTemplate = hbr.compile(reportTemplate);
    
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
        
        $('#please-wait-modal').modal('show');
        analytics.countSummary(specialtyId, surgeonId, roomGroupId, cardId, order, function(data) {
            $('#please-wait-modal').modal('hide');

            var $report = $countSummary.find('.count-summary-pnl');
            $report.html(compiledReportOutputTemplate(data));
        });
    };

    var renderCountSummaryByCard = function(data) {
         var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary by Card"]');
        $countSummary.html(compiledCountSummary(data.Parameters));
        $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', renderCountSummaryByCardData);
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
        
        $('#please-wait-modal').modal('show');
        analytics.countSummaryByCard(specialtyId, surgeonId, roomGroupId, cardId, order, function(data) {
            $('#please-wait-modal').modal('hide');

            var $report = $countSummary.find('.count-summary-pnl');
            $report.html(compiledReportOutputTemplate(data));
        });
    };

    var renderTrayRationalization = function(data) {
         var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
            $trayRationalization.html(compiledTrayRationalization(data.Parameters));
            $trayRationalization.find('.select2').select2({ width: '400px' })
                .on('change', renderTrayRationalizationData);
    };

    var renderTrayRationalizationData = function() {
        var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
        var specialtyId = $trayRationalization.find('.rationalization-specialty').val();
        var surgeonId = $trayRationalization.find('.rationalization-surgeon').val();
        var trayId = $trayRationalization.find('.rationalization-tray').val();
        var order = $trayRationalization.find('.rationalization-order').val();
        
        refreshSurgeon(specialtyId, $trayRationalization.find('.rationalization-surgeon'));

        $('#please-wait-modal').modal('show');
        analytics.trayRationalization(specialtyId, surgeonId, trayId, order, function(data) {
            $('#please-wait-modal').modal('hide');

            var $report = $('#tray-rationalization');
            $report.html(compiledReportOutputTemplate(data));
        });
    };

    var renderInstrumentUsage = function(data) {
         var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
        $instrumentUsage.html(compiledInstrumentUsage(data.Parameters));
        $instrumentUsage.find('.select2').select2({ width: '400px' })
                .on('change', renderInstrumentUsageData);
        $instrumentUsage.on('click', '.rationalization-clear', clearInstrumentUsage);
    };

    var clearInstrumentUsage = function() {
        var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
        $instrumentUsage.find('select').val(null);
        
        var $report = $('#instrument-usage-report');
        $report.html(compiledReportOutputTemplate(null));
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
        $('#please-wait-modal').modal('show');

        analytics.instrumentUsage(specialtyId, surgeonId, categoryId, procedureId, cpt, trayId, order, group, function(data) {
            $('#please-wait-modal').modal('hide');

            var $report = $('#instrument-usage-report');
            $report.html(compiledReportOutputTemplate(data));
        });
    };

    var renderConcordanceReport = function(data) {
         var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Concordance Report"]');
        $concordanceReport.html(compiledConcordanceReport(data.Parameters));
        $concordanceReport.find('.select2').select2({ width: '400px' })
                .on('change', renderConcordanceReportData);
    };

    var renderConcordanceReportData = function() {
        var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Concordance Report"]');
        var specialtyId = $concordanceReport.find('.rationalization-specialty').val();
        var surgeonId = $concordanceReport.find('.rationalization-surgeon').val();
        var procedureId = $concordanceReport.find('.rationalization-procedure').val();
        var trayId = $concordanceReport.find('.rationalization-tray').val();
        var order = $concordanceReport.find('.rationalization-order').val();

        refreshSurgeon(specialtyId, $concordanceReport.find('.rationalization-surgeon'));
        
        $('#please-wait-modal').modal('show');
        analytics.concordanceReport(specialtyId, surgeonId, procedureId, trayId, order, function(data) {
            $('#please-wait-modal').modal('hide');

            var $report = $('#concordance-report');
            $report.html(compiledReportOutputTemplate(data));
        });
    };
    
    init();

    // Public API
    return {};

});