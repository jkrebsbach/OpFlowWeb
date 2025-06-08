/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars',
    'downloadjs',
    'lodash',
    'moment',
    'datepicker',
    'chartjs',
    'select2',
    'opflow/model/analytics',
    'opflow/model/cards',
    'text!opflow/view/analytics/count-summary-template.html',
    'text!opflow/view/analytics/count-sample-dispersion.html',
    'text!opflow/view/analytics/count-sample-dispersion-summary.html',
    'text!opflow/view/analytics/procedure-mix-template.html',
    'text!opflow/view/analytics/supply-count-template.html',
    'text!opflow/view/analytics/count-distribution-template.html',
    'text!opflow/view/analytics/count-distribution-summary.html',
    'text!opflow/view/analytics/tray-consolidation-template.html',
    'text!opflow/view/analytics/tray-consolidation-list.html',
    'text!opflow/view/analytics/tray-rationalization-template.html',
    'text!opflow/view/analytics/tray-reduction-summary-template.html',
    'text!opflow/view/analytics/vendor-tray-rationalization-template.html',
    'text!opflow/view/analytics/tray-scope-template.html',
    'text!opflow/view/analytics/supply-cost-template.html',
    'text!opflow/view/analytics/instrument-usage-template.html',
    'text!opflow/view/analytics/disposable-usage-template.html',
    'text!opflow/view/analytics/report-output-template.html',
    'text!opflow/view/analytics/horizontal-output-template.html',
    'text!opflow/view/analytics/tray-concordance-report-template.html',
    'text!opflow/view/analytics/tray-concordance-report-summary.html',
    'text!opflow/view/analytics/concordance-report-legend.html',
    'text!opflow/view/analytics/supply-concordance-report-template.html',
    'text!opflow/view/analytics/supply-concordance-report-summary.html',
    'text!opflow/view/analytics/service-line-review.html',
    'text!opflow/view/analytics/service-line-review-summary.html',
    'text!opflow/view/analytics/supply-waste-template.html',
    'text!opflow/view/analytics/supply-open-template.html',
    'text!opflow/view/analytics/supply-usage-variance.html',
    'text!opflow/view/analytics/supply-savings-template.html',
    'text!opflow/view/analytics/supply-savings-summary.html',
    'text!opflow/view/analytics/card-redundancy-template.html',
    'text!opflow/view/analytics/procedure-redundancy-template.html',
    'text!opflow/view/analytics/tray-procedure-mix-template.html',
    'text!opflow/view/analytics/excess-inventory-template.html',
    'text!opflow/view/analytics/report-template.html',
    'text!opflow/view/analytics/vendor-tray-concordance-template.html',
    'text!opflow/view/analytics/opp-summary-template.html',
    'text!opflow/view/analytics/opp-summary-output.html'
], function(
    $,
    hbr,
    downloadjs,
    lodash,
    moment,
    datepicker,
    chartjs,
    select2,
    analytics,
        cards,
        countSummaryTemplate,
        countSampleDispersion,
        countSampleDispersionSummary,
        procedureMixTemplate,
        supplyCountTemplate,
        countDistributionTemplate,
        countDistributionSummary,
    trayConsolidationTemplate,
    trayConsolidationList,
        trayRationalizationTemplate,
        trayReductionSummaryTemplate,
    vendorTrayRationalizationTemplate,
    trayScopeTemplate,
    supplyCostTemplate,
    instrumentUsageTemplate,
    disposableUsageTemplate,
    reportOutputTemplate,
    horizontalOutputTemplate,
    trayConcordanceReportTemplate,
        trayConcordanceReportSummary,
        concordanceReportLegend,
        supplyConcordanceReportTemplate,
        supplyConcordanceReportSummary,
    serviceLineReview,
    serviceLineReviewSummary,
    supplyWasteTemplate,
    supplyOpenTemplate,
        supplyUsageVarianceTemplate,
    supplySavingsTemplate,
        supplySavingsSummary,
        cardRedundancyTemplate,
        procedureRedundancyTemplate,
        trayProcedureMixTemplate,
    excessInventoryTemplate,
    reportTemplate,
    vendorTrayConcordanceTemplate,
        oppSummaryTemplate,
        oppSummaryOutput
) {
    
    var compiledCountSummary = hbr.compile(countSummaryTemplate);
    var compiledCountSampleDispersion = hbr.compile(countSampleDispersion);
    var compiledCountSampleDispersionSummary = hbr.compile(countSampleDispersionSummary);
    var compiledProcedureMix = hbr.compile(procedureMixTemplate);
    var compiledSupplyCount = hbr.compile(supplyCountTemplate);
    var compiledCountDistribution = hbr.compile(countDistributionTemplate);
    var compiledCountDistributionSummary = hbr.compile(countDistributionSummary);
    var compiledTrayConsolidation = hbr.compile(trayConsolidationTemplate);
    var compiledTrayConsolidationList = hbr.compile(trayConsolidationList);
    var compiledTrayRationalization = hbr.compile(trayRationalizationTemplate);
    var compiledVendorTrayRationalization = hbr.compile(vendorTrayRationalizationTemplate);
    var compiledTrayReductionSummary = hbr.compile(trayReductionSummaryTemplate);
    var compiledTrayScope = hbr.compile(trayScopeTemplate);
    var compiledSupplyCost = hbr.compile(supplyCostTemplate);
    var compiledInstrumentUsage = hbr.compile(instrumentUsageTemplate);
    var compiledDisposableUsage = hbr.compile(disposableUsageTemplate);
    var compiledReportOutputTemplate = hbr.compile(reportOutputTemplate);
    var compiledHorizontalOutputTemplate = hbr.compile(horizontalOutputTemplate);
    var compiledTrayConcordanceReport = hbr.compile(trayConcordanceReportTemplate);
    var compiledTrayConcordanceReportSummary = hbr.compile(trayConcordanceReportSummary);
    var compiledConcordanceReportLegend = hbr.compile(concordanceReportLegend);
    var compiledSupplyConcordanceReport = hbr.compile(supplyConcordanceReportTemplate);
    var compiledSupplyConcordanceReportSummary = hbr.compile(supplyConcordanceReportSummary);
    var compiledReportTemplate = hbr.compile(reportTemplate);
    var compiledServiceLineReview = hbr.compile(serviceLineReview);
    var compiledServiceLineReviewSummary = hbr.compile(serviceLineReviewSummary);
    var compiledSupplyWasteTemplate = hbr.compile(supplyWasteTemplate);
    var compiledSupplyOpenTemplate = hbr.compile(supplyOpenTemplate);
    var compiledSupplyUsageVarianceTemplate = hbr.compile(supplyUsageVarianceTemplate);
    var compiledSupplySavingsTemplate = hbr.compile(supplySavingsTemplate);
    var compiledSupplySavingsSummary = hbr.compile(supplySavingsSummary);
    var compiledCardRedundancyTemplate = hbr.compile(cardRedundancyTemplate);
    var compiledProcedureRedundancyTemplate = hbr.compile(procedureRedundancyTemplate);
    var compiledTrayProcedureMixTemplate = hbr.compile(trayProcedureMixTemplate);
    var compiledExcessInventoryTemplate = hbr.compile(excessInventoryTemplate);
    var compiledVendorTrayConcordanceTemplate = hbr.compile(vendorTrayConcordanceTemplate);
    var compiledOPPSummaryTemplate = hbr.compile(oppSummaryTemplate);
    var compiledOPPSummaryOutput = hbr.compile(oppSummaryOutput);
    
    var surgeons;
    var specialties;
    var metrics;
    var procedureGroups;
    var proposedTrays;
    var procedureProfiles;
    var caseProfiles;

        var reportCategories = [
            {
                "Category": "Sampling",
                "Reports": [
                    { ReportID: 1, Name: "Count Distribution", Description: "Use to determine which surgeons/cards have low counts" },
                    { ReportID: 2, Name: "Count Sample Dispersion", Description: "Use to see when/which surgeons/cards have been collected" },
                    { ReportID: 3, Name: "Procedure Mix", Description: "Use to view cards used by procedure group" },
                    { ReportID: 4, Name: "Tray Procedure Mix", Description: "Use to view trays used by procedure group" }
                ]
            },
            {
                "Category": "Trays",
                "Reports": [
                    { ReportID: 11, Name: "Count Summary", Description: "Use to determine how many counts have been performed for OPP and rationalization" },
                    { ReportID: 12, Name: "Tray Consolidation", Description: "Use to create consolidation plan" },
                    { ReportID: 13, Name: "Tray Rationalization", Description: "Use to see which trays need to be rationalized" },
                    { ReportID: 14, Name: "Tray Reduction Summary", Description: "Use to show potential tray reduction and finished count studies of those trays" },
                    { ReportID: 15, Name: "Tray Scope Report", Description: "Use in consolidation to see which cards certain trays are on and rationalization to see the spread of counts across cards" },
                    { ReportID: 16, Name: "Instrument Usage", Description: "Use to see usage over multiple cases" },
                    { ReportID: 17, Name: "Tray Concordance Report", Description: "Use to compare instrument usages in trays across surgeons" },
                    { ReportID: 18, Name: "Card Instrument Redundancy", Description: "Use to decide if instruments can be taken off trays commonly used together among cards" },
                    { ReportID: 19, Name: "Procedure Instrument Redundancy", Description: "Use to decide if instruments can be taken off trays commonly used together among procedures" },
                    { ReportID: 110, Name: "Excess Inventory for Finalized Trays", Description: "Used to show total proposed instruments to remove from trays" }
                ]
            },
            {
                "Category": "Vendor",
                "Reports": [
                    { ReportID: 21, Name: "Vendor Tray Rationalization", Description: "Used by vendors to see which trays need to be rationalized" },
                    { ReportID: 22, Name: "Vendor Tray Concordance Report", Description: "Used by vendors to compare instrument usages in trays across surgeons" },
                    { ReportID: 23, Name: "OPP Summary Report", Description: "Summarize OPP data" }
                ]
            },
            {
                "Category": "Supplies",
                "Reports": [
                    { ReportID: 31, Name: "Disposable Usage", Description: "Use to see supply usage over multiple counts" },
                    { ReportID: 32, Name: "Supply Card Cost Report", Description: "Use to view cost of supplies on cards" },
                    { ReportID: 33, Name: "Supply Waste Report", Description: "Use to show supply waste" },
                    { ReportID: 34, Name: "Supply Open vs Used", Description: "Use to see open and usage data from counts" },
                    { ReportID: 35, Name: "Supply Usage Variance", Description: "Use to determine where changes need to be made in cards" },
                    { ReportID: 36, Name: "Service Line Review", Description: "Use to summarize count data over a service line" },
                    { ReportID: 37, Name: "Supply Concordance Report", Description: "Use to compare supply usages of surgeons" },
                    { ReportID: 38, Name: "Supply Savings Estimator", Description: "Use to see cost savings from card changes" },
                    { ReportID: 39, Name: "Supply Count", Description: "Use to determine surgeons/cards/procedures needing to be counted" }
                ]
            }
        ];

    var init = function() {
        var $contentAppHeading = $('#content-app-heading');

        $('#report-content').on('click', '.lnk-all-surgeons', selectSurgeons);

        refreshPage();
    };

    var refreshPage = function () {
        $('#report-content').html(compiledReportTemplate(reportCategories));

        $('#please-wait-modal').modal('show');
        analytics.getReports(function (data) {
            surgeons = data.Parameters.Surgeons;
            specialties = data.Parameters.Specialties;
            metrics = data.Parameters.Metrics;
            procedureGroups = data.Parameters.CardCategories;
            proposedTrays = data.Parameters.ProposedTrays;
            caseProfiles = data.Parameters.CaseProfiles;
            procedureProfiles = data.Parameters.ProcedureProfiles;

            renderCountSummary(data);
            renderCountSampleDispersion(data);
            renderProcedureMix(data);
            renderTrayProcedureMix(data);
            renderSupplyCount(data);
            renderCountDistribution(data);
            renderTrayConsolidation(data);
            renderTrayReductionSummary(data);
            renderTrayRationalization(data);
            renderVendorTrayRationalization(data);
            renderTrayScope(data);
            renderInstrumentUsage(data);
            renderDisposableUsage(data);
            renderTrayConcordanceReport(data);
            renderSupplyConcordanceReport(data);
            renderVendorConcordanceReport(data);
            renderOPPSummaryReport(data);
            renderServiceLineReview(data);
            renderSupplyOpen(data);
            renderSupplyWaste(data);
            renderSupplyCost(data);
            renderSupplyUsageVariance(data);
            renderSupplySavings(data);
            renderCardRedundancy(data);
            renderProcedureRedundancy(data);
            renderExcessInventory(data);

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            $('#please-wait-modal').modal('hide');
        });
    };

    var refreshQuestions = function(caseProfileId, $questionSelect) {
        var caseProfile = $questionSelect.data('case-profile-id');
        
        if (caseProfileId == caseProfile)
            return;

        if (caseProfileId != '')
            caseProfileId = parseInt(caseProfileId);

        $questionSelect.data('case-profile-id', caseProfileId);
        
        $questionSelect.empty();

        var questions = new Array();
        var profile = _.find(caseProfiles, { CaseProfileID: caseProfileId });
        if (profile != null)
            questions = profile.Questions;
        
        $.each(questions, function(idx, question) {
            var questionData = new Option(question.Question, question.QuestionID, false, false);
            $questionSelect.append(questionData);
        });

        $questionSelect.val('');
        $questionSelect.trigger('change');
    };

    var refreshAnswers = function(caseProfileId, questionId, $answerSelect) {
        var question = $answerSelect.data('question-id');

        if ($(questionId).not(question).length === 0 && $(question).not(questionId).length === 0)
            return;

        if (caseProfileId != '')
            caseProfileId = parseInt(caseProfileId);
                
        $answerSelect.data('question-id', questionId);
        
        $answerSelect.empty();

        var questions = new Array();
        var profile = _.find(caseProfiles, { CaseProfileID: caseProfileId });
        if (profile != null)
            questions = profile.Questions;

        $.each(questions, function (idxQ, question) {
            if (questionId != null && !questionId.includes(question.QuestionID.toString())) {
                return true;
            }

            $.each(question.Answers, function (idxA, answer) {
                var answerData = new Option(question.Question + ' - ' + answer.Answer, answer.AnswerID, false, false);
                $answerSelect.append(answerData);
            });
        });

        $answerSelect.val('');
        $answerSelect.trigger('change');
    };

    var refreshProcedureProfile = function(specialtyId, $profileSelect) {
        var specialty = $profileSelect.data('specialty-id');
        
        if ($(specialtyId).not(specialty).length === 0 && $(specialty).not(specialtyId).length === 0)
            return;
        
        $profileSelect.data('specialty-id', specialtyId);
        
        $profileSelect.empty();
        
        $.each(procedureProfiles, function (idx, procedureProfile) {
            var specialtyMatch = false;
            if (specialtyId == null)
                specialtyMatch = true;
            else {

                $.each(procedureProfile.Specialties, function (sIdx, profileSpecialty) {
                    if (specialtyId.includes(profileSpecialty.SpecialtyID.toString())) {
                        specialtyMatch = true;
                    }
                });
            }

            if (specialtyMatch) {
                var profileData = new Option(procedureProfile.ProcedureProfileName, procedureProfile.ProcedureProfileID, false, false);
                $profileSelect.append(profileData);
            }
        });
        
        $profileSelect.val('');
        $profileSelect.trigger('change');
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

    var refreshMetrics = function(cardCategoryId, $metricSelect) {
        var cardCategory = $metricSelect.data('category-id');
        
        if ($(cardCategoryId).not(cardCategory).length === 0 && $(cardCategory).not(cardCategoryId).length === 0)
            return;
        
        $metricSelect.data('category-id', cardCategoryId);

        $metricSelect.empty();

        $.each(metrics, function (idx, metric) {
            if (cardCategoryId != null && !metric.CardCategories.some(r => cardCategoryId.indexOf(r.CardCategoryID.toString()) >= 0)) {
                return true;
            }

            var metricData = new Option(metric.QuestionText + ' - All Answers', metric.ProcedureProfileMetricID, false, false);
            $metricSelect.append(metricData);

            $.each(metric.Answers, function (idx, answer) {
                metricData = new Option(metric.QuestionText + ' - ' + answer.AnswerText, answer.ProcedureProfileMetricID, false, false);
                $metricSelect.append(metricData);
            });
        });
        
        $metricSelect.val('');
        $metricSelect.trigger('change');
    };

    var refreshCard = function(surgeonId, $cardSelect) {
        var surgeon = $cardSelect.data('surgeon-id');
        
        if ($(surgeonId).not(surgeon).length === 0 && $(surgeon).not(surgeonId).length === 0)
            return;

        $cardSelect.data('surgeon-id', surgeonId).html('');

        if (surgeonId == '' || surgeonId == null) {
            var data = [{ id: '', text: 'Select surgeon' }];
            $cardSelect.select2({ 'data': data });
        } else {
            cards.search(null, surgeonId, null, null, null, function(data) {
                var options = _.map(data, function(el) {
                    return { id: el.CardID, text: el.CardDescription };
                });
                options.splice(0, 0, { id: '', text: 'All cards'});
                $cardSelect.select2({ data: options });
            });
        }
        
        $cardSelect.val('');
        $cardSelect.trigger('change');
    };

    var refreshProcedureGroup = function (specialtyId, $procedureGroupSelect) {
        var specialty = $procedureGroupSelect.data('specialty-id');

        if ($(specialtyId).not(specialty).length === 0 && $(specialty).not(specialtyId).length === 0)
            return;

        $procedureGroupSelect.data('specialty-id', specialtyId).html('');

        var filterProcs = new Array();
        if (specialtyId == '' || specialtyId == null) {
            filterProcs = procedureGroups;
        } else {
            $.each(specialties, function (idx, specialty) {
                if (specialtyId.includes(specialty.SpecialtyID.toString())) {
                    filterProcs = filterProcs.concat(specialty.CardCategories);
                }
            });
        }

        var groupProcs = _.groupBy(filterProcs, 'CardCategoryID');
        var data = _.map(groupProcs, function (el) {
            return { id: el[0].CardCategoryID, text: el[0].CategoryName };
        });

        $procedureGroupSelect.select2({
            'data': data, width: '400px'
        });

        $procedureGroupSelect.val('');
        $procedureGroupSelect.trigger('change');
    };

    var refreshUsedCard = function(surgeonId, trayId, categoryId, $cardSelect) {
        var surgeon = $cardSelect.data('surgeon-id');
        var tray = $cardSelect.data('tray-id');
        var category = $cardSelect.data('category-id');

        var surgeonSame = ($(surgeonId).not(surgeon).length === 0 && $(surgeon).not(surgeonId).length === 0);
        var traySame = ($(trayId).not(tray).length === 0 && $(tray).not(trayId).length === 0);
        var categorySame = ($(categoryId).not(category).length === 0 && $(category).not(categoryId).length === 0);
        if (surgeonSame && traySame && categorySame)
            return;

        $cardSelect.data('surgeon-id', surgeonId).data('tray-id', trayId).data('category-id', categoryId).html('');

        if (surgeonId == '' || surgeonId == null) {
            var data = [{ id: '', text: 'Select surgeon' }];
            $cardSelect.select2({ 'data': data });
        } else {
            $('#please-wait-modal').modal('show');
            cards.searchUsed(surgeonId, trayId, categoryId, function(data) {
                $('#please-wait-modal').modal('hide');

                var options = _.map(data, function(el) {
                    return { id: el.CardID, text: el.CardDescription + '-' + el.OwnerFullName + '(' + el.TimesUsedBig + ')' };
                });
                options.splice(0, 0, { id: '', text: 'All cards'});
                $cardSelect.select2({ data: options });
            });
        }
        
        $cardSelect.val('');
        $cardSelect.trigger('change');
    };

    var refreshProposedTray = function(specialtyId, $traySelect) {
        var specialty = $traySelect.data('specialty-id');
        
        var specialtySame = ($(specialtyId).not(specialty).length === 0 && $(specialty).not(specialtyId).length === 0);
        
        if (specialtySame)
            return;
        
        $traySelect.data('specialty-id', specialtyId);
         
        $traySelect.empty();
        
        $.each(proposedTrays, function(idx, proposedTray) {
            if (specialtyId != null && proposedTray.SpecialtyID != null && !specialtyId.includes(proposedTray.SpecialtyID.toString())) {
                return true;
            }

            var trayData = new Option(proposedTray.TrayName, proposedTray.TrayProposalID, false, false);
            $traySelect.append(trayData);
        });
        
        $traySelect.val('');
        $traySelect.trigger('change');
    };

    var selectSurgeons = function(event) {
        event.preventDefault();

        var $report = $(this).closest('.embedded-report');
        var $surgeonSelect = $report.find('.rationalization-surgeon');

        var options = new Array();
        $.each($surgeonSelect.find('option'), function(idx, option) {
            if (option.value != '') {
                options.push(option.value);
            }
        });

        $surgeonSelect.val(options);
        $surgeonSelect.trigger('change');
    };

    var renderCountSummary = function(data) {
         var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary"]');
        $countSummary.html(compiledCountSummary(data.Parameters));
        $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', refreshCountSummaryData);
        
        $countSummary.on('click', '.run-report', renderCountSummaryData);
    };

    var refreshCountSummaryData = function() {
        var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary"]');
        var specialtyId = $countSummary.find('.rationalization-specialty').val();
        var surgeonId = $countSummary.find('.rationalization-surgeon').val();
    
        refreshSurgeon(specialtyId, $countSummary.find('.rationalization-surgeon'));
        refreshCard(surgeonId, $countSummary.find('.rationalization-card'));
        refreshProcedureGroup(specialtyId, $countSummary.find('.rationalization-card-category'));
    };
    
    var renderCountSummaryData = function() {
        var $target = $(this);
        var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Summary"]');
        var specialtyId = $countSummary.find('.rationalization-specialty').val();
        var surgeonId = $countSummary.find('.rationalization-surgeon').val();
        var roomGroupId = $countSummary.find('.rationalization-room-group').val();
        var cardId = $countSummary.find('.rationalization-card').val();
        var cardCategoryId = $countSummary.find('.rationalization-card-category').val();
        var trayId = $countSummary.find('.rationalization-tray').val();
        var cardType = $countSummary.find('.card-type').val();
        var order = $countSummary.find('.rationalization-order').val();
        var group = $countSummary.find('.rationalization-group').val();

        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.countSummary(specialtyId,
                surgeonId,
                roomGroupId,
                cardId,
                cardCategoryId,
                trayId,
                cardType,
                order,
                group,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $countSummary.find('.count-summary-pnl');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.countSummaryExport(specialtyId,
                surgeonId,
                roomGroupId,
                cardId,
                cardCategoryId,
                trayId,
                cardType,
                order,
                group,
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Count Summary.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
        }
        };

        var renderCountSampleDispersion = function (data) {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Sample Dispersion"]');
            $countSummary.html(compiledCountSampleDispersion(data.Parameters));
            $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', refreshCountSampleDispersionData);

            $countSummary.on('click', '.run-report', renderCountSampleDispersionData);
        };

        var refreshCountSampleDispersionData = function () {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Sample Dispersion"]');
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $countSummary.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $countSummary.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $countSummary.find('.rationalization-card-category'));
        };

        var renderCountSampleDispersionData = function () {
            var $target = $(this);
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Count Sample Dispersion"]');
            var countType = $countSummary.find('.rationalization-count').val();
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();
            var trayId = $countSummary.find('.rationalization-tray').val();
            var itemId = $countSummary.find('.rationalization-item').val();
            var cardCategoryId = $countSummary.find('.rationalization-card-category').val();
            var startDate = $countSummary.find('.rationalization-start-date').val();
            var endDate = $countSummary.find('.rationalization-end-date').val();
            var group = $countSummary.find('.rationalization-group').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.countSampleDispersion(countType,
                    specialtyId,
                    surgeonId,
                    trayId,
                    itemId,
                    cardCategoryId,
                    startDate,
                    endDate,
                    group,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $countSummary.find('.count-sample-dispersion-pnl');
                        $report.html(compiledCountSampleDispersionSummary(data));
                    });
            } else {
                analytics.countSampleDispersionExport(countType,
                    specialtyId,
                    surgeonId,
                    trayId,
                    itemId,
                    cardCategoryId,
                    startDate,
                    endDate,
                    group,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Count Sample Dispersion.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

        var renderProcedureMix = function (data) {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Procedure Mix"]');
            $countSummary.html(compiledProcedureMix(data.Parameters));
            $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', refreshProcedureMixData);

            $countSummary.on('click', '.run-report', renderProcedureMixData);
        };

        var refreshProcedureMixData = function () {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Procedure Mix"]');
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $countSummary.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $countSummary.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $countSummary.find('.rationalization-card-category'));
        };

        var renderProcedureMixData = function () {
            var $target = $(this);
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Procedure Mix"]');
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();
            var trayId = $countSummary.find('.rationalization-tray').val();
            var itemId = $countSummary.find('.rationalization-item').val();
            var cardCategoryId = $countSummary.find('.rationalization-card-category').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.procedureMix(specialtyId,
                    surgeonId,
                    trayId,
                    itemId,
                    cardCategoryId,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $countSummary.find('.procedure-mix-pnl');
                        $report.html(compiledReportOutputTemplate(data));
                    });
            } else {
                analytics.procedureMixExport(specialtyId,
                    surgeonId,
                    trayId,
                    itemId,
                    cardCategoryId,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Count Sample Dispersion.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

        var renderTrayProcedureMix = function (data) {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Tray Procedure Mix"]');
            $countSummary.html(compiledTrayProcedureMixTemplate(data.Parameters));
            $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', refreshTrayProcedureMixData);

            $countSummary.on('click', '.run-report', renderTrayProcedureMixData);
        };

        var refreshTrayProcedureMixData = function () {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Tray Procedure Mix"]');
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $countSummary.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $countSummary.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $countSummary.find('.rationalization-card-category'));
            refreshMetrics(categoryId, $countSummary.find('.rationalization-metric'));
        };

        var renderTrayProcedureMixData = function () {
            var $target = $(this);
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Tray Procedure Mix"]');
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();
            var trayId = $countSummary.find('.rationalization-tray').val();
            var cardCategoryId = $countSummary.find('.rationalization-card-category').val();
            var metricId = $countSummary.find('.rationalization-metric').val();
            var minTray = $countSummary.find('.rationalization-tray-size').val();
            var trayTypeId = $countSummary.find('.rationalization-tray-type').val();
            var vendorTray = $countSummary.find('.rationalization-vendor-tray').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.trayProcedureMix(specialtyId,
                    surgeonId,
                    trayId,
                    cardCategoryId,
                    metricId,
                    minTray,
                    trayTypeId,
                    vendorTray,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $countSummary.find('.tray-procedure-mix-pnl');
                        $report.html(compiledReportOutputTemplate(data));
                    });
            } else {
                analytics.trayProcedureMixExport(specialtyId,
                    surgeonId,
                    trayId,
                    cardCategoryId,
                    metricId,
                    minTray,
                    trayTypeId,
                    vendorTray,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Count Sample Dispersion.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

        var renderSupplyCount = function (data) {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Supply Count"]');
            $countSummary.html(compiledSupplyCount(data.Parameters));
            $countSummary.find('.select2').select2({ width: '400px' })
                .on('change', refreshSupplyCountData);

            $countSummary.on('click', '.run-report', renderSupplyCountData);
        };

        var refreshSupplyCountData = function () {
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Supply Count"]');
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $countSummary.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $countSummary.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $countSummary.find('.rationalization-card-category'));
        };

        var renderSupplyCountData = function () {
            var $target = $(this);
            var $countSummary = $('#report-content').find('.embedded-report[data-report="Supply Count"]');
            var specialtyId = $countSummary.find('.rationalization-specialty').val();
            var surgeonId = $countSummary.find('.rationalization-surgeon').val();
            var cardId = $countSummary.find('.rationalization-card').val();
            var cardCategoryId = $countSummary.find('.rationalization-card-category').val();
            var group = $countSummary.find('.rationalization-group').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.supplyCount(specialtyId,
                    surgeonId,
                    cardId,
                    cardCategoryId,
                    group,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $countSummary.find('.count-summary-pnl');
                        $report.html(compiledReportOutputTemplate(data));
                    });
            } else {
                analytics.supplyCountExport(specialtyId,
                    surgeonId,
                    cardId,
                    cardCategoryId,
                    group,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Count Summary.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

        var renderCountDistribution = function (data) {
            var $countDistribution = $('#report-content').find('.embedded-report[data-report="Count Distribution"]');
            $countDistribution.html(compiledCountDistribution(data.Parameters));
            $countDistribution.find('.select2').select2({ width: '400px' })
                .on('change', refreshCountDistributionData);

            $countDistribution.find('.filter-switch').on('click', updateCountDistributionToggles);

            $countDistribution.on('click', '.run-report', renderCountDistributionData);
        };

        var refreshCountDistributionData = function () {
            var $countDistribution = $('#report-content').find('.embedded-report[data-report="Count Distribution"]');
            var specialtyId = $countDistribution.find('.rationalization-specialty').val();
            var surgeonId = $countDistribution.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $countDistribution.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $countDistribution.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $countDistribution.find('.rationalization-card-category'));
        };

        var updateCountDistributionToggles = function (e) {
            var $countDistribution = $('#report-content').find('.embedded-report[data-report="Count Distribution"]');
            var $target = $(this);

            var type = $target.data('type');
            var value = $target.data('value');

            var $checks = $countDistribution.find('.filter-switch[data-type="' + type + '"]');
            $.each($checks, function (idx, dom) {
                if ($(dom).data('value') != value) {
                    dom.checked = false;
                }
            });

            if (!$target.is(':checked')) {
                $checks[0].checked = true;
            }
        };

        var renderCountDistributionData = function () {
            var $target = $(this);
            var $countDistribution = $('#report-content').find('.embedded-report[data-report="Count Distribution"]');
            var specialtyId = $countDistribution.find('.rationalization-specialty').val();
            var surgeonId = $countDistribution.find('.rationalization-surgeon').val();
            var cardId = $countDistribution.find('.rationalization-card').val();
            var cardCategoryId = $countDistribution.find('.rationalization-card-category').val();
            var minCost = $countDistribution.find('.rationalization-cost').val();
            var cardFilter = $countDistribution.find('.filter-switch[data-type="card"]:checked').data('value');
            var surgeonFilter = $countDistribution.find('.filter-switch[data-type="surgeon"]:checked').data('value');
            var group = $countDistribution.find('.rationalization-group').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.countDistribution(specialtyId,
                    surgeonId,
                    cardId,
                    cardCategoryId, minCost,
                    cardFilter, surgeonFilter,
                    group,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $summary = $countDistribution.find('#count-distribution-report-summary');
                        $summary.html(compiledCountDistributionSummary(data));
                    });
            } else {
                analytics.countDistributionExport(specialtyId,
                    surgeonId,
                    cardId,
                    cardCategoryId, minCost,
                    cardFilter, surgeonFilter,
                    group,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Count Summary.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

        var collapseConsolidationRows = function (e) {
            e.preventDefault();

            var $report = $('#report-content').find('.embedded-report[data-report="Tray Consolidation"]');
            var $table = $report.find('.table');

            var expand = true;
            var $target = $(this);
            if ($target.data('expanded') == true) {
                expand = false;
            }

            if ($target.data('type') == 'group') {
                var $group = $target.closest('.grouping');

                toggleIcon($target.find('.group-icon'), expand);


                var $next = $group.next();
                while ($next.length > 0 && !$next.hasClass('grouping')) {
                    if ($next.hasClass('level-1')) {
                        toggleTray($table, $next, expand);
                    }

                    $next = $next.next();
                }
            } else {
                var $tray = $target.closest('.level-1');
                toggleTray($table, $tray, expand);
            }

            $target.data('expanded', expand);

        };

        var toggleTray = function ($table, $tray, expand) {
            var identity = $tray.data('identity');
            var $children = $table.find('.level-2[data-parent-identity=' + identity + ']');
            var $grandChildren = $table.find('.level-3[data-grandparent-identity=' + identity + ']');
            $children = $children.add($grandChildren);

            toggleIcon($tray.find('.group-icon'), expand); 

            if (expand)
                $children.show();
            else
                $children.hide();
        };

        var toggleIcon = function ($icon, expand) {
            if (expand) {
                $icon.removeClass('fa-chevron-up').addClass('fa-chevron-down');
            } else {
                $icon.addClass('fa-chevron-up').removeClass('fa-chevron-down');
            }
        };

        var renderTrayConsolidation = function (data) {
            var $report = $('#report-content').find('.embedded-report[data-report="Tray Consolidation"]');
            $report.html(compiledTrayConsolidation(data.Parameters));
            $report.find('.select2').select2({ width: '400px' });

            $report.on('click', '.run-report', renderTrayConsolidationData);
            $report.on('click', '.group-collapse', collapseConsolidationRows);
            $report.on('click', '.download-consolidation', downloadConsolidation);
        };

        var renderTrayConsolidationData = function () {
            var $target = $(this);
            var $report = $('#report-content').find('.embedded-report[data-report="Tray Consolidation"]');
            var specialtyId = $report.find('.rationalization-specialty').val();
            var trayId = $report.find('.rationalization-tray').val();
            var maxSize = $report.find('.rationalization-max-size').val();
            var minCards = $report.find('.rationalization-min-cards').val();
            var minConsolidationInstances = $report.find('.rationalization-consolidation-min-instances').val();
            var minTargetInstances = $report.find('.rationalization-target-min-instances').val();
            var overlap = $report.find('.rationalization-overlap').val();
            var reallocation = $report.find('.rationalization-reallocation-tray').val();
            var effect = $report.find('.rationalization-effect').val();
            var procedureGroup = $report.find('.rationalization-procedure-group').val();
            var group = $report.find('.rationalization-group').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.trayConsolidation(specialtyId,
                    trayId,
                    maxSize,
                    minCards,
                    minConsolidationInstances,
                    minTargetInstances,
                    overlap,
                    reallocation,
                    effect,
                    procedureGroup,
                    group,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $('#tray-consolidation');
                        $report.html(compiledTrayConsolidationList({ Results: data }));

                        $('.level-2, .level-3').hide();
                    });
            } else {
                analytics.trayConsolidationExport(specialtyId,
                    trayId,
                    maxSize,
                    minCards,
                    minConsolidationInstances,
                    minTargetInstances,
                    overlap,
                    reallocation,
                    effect,
                    procedureGroup,
                    group,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Tray Consolidation.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

        var downloadConsolidation = function () {
            var $target = $(this);
            var $report = $('#report-content').find('.embedded-report[data-report="Tray Consolidation"]');
            var specialtyId = $report.find('.rationalization-specialty').val();
            var trayId = $report.find('.rationalization-tray').val();
            var maxSize = $report.find('.rationalization-max-size').val();
            var minCards = $report.find('.rationalization-min-cards').val();
            var minConsolidationInstances = $report.find('.rationalization-consolidation-min-instances').val();
            var minTargetInstances = $report.find('.rationalization-target-min-instances').val();
            var overlap = $report.find('.rationalization-overlap').val();
            var reallocation = $report.find('.rationalization-reallocation-tray').val();
            var group = $report.find('.rationalization-group').val();
            var exports = new Array();

            $.each($report.find('.level-1'), function (idx, dom) {
                var $check = $(dom).find('input:checked');
                if ($check.length > 0) {
                    var identity = $check.data('identity');

                    var tray = {
                        TrayID: $check.data('tray-id'),
                        Children: new Array()
                    };

                    $.each($report.find('.level-2[data-parent-identity=' + identity+ ']'), function (idx2, dom2) {
                        var $check2 = $(dom2).find('input:checked');
                        if ($check2.length > 0) {
                            var identity2 = $check2.data('identity');

                            var tray2 = {
                                TrayID: $check2.data('tray-id'),
                                Children: new Array()
                            };

                            $.each($report.find('.level-3[data-parent-identity=' + identity2 + ']'), function (idx3, dom3) {
                                var $check3 = $(dom3).find('input:checked');
                                if ($check3.length > 0) {
                                    var tray3 = {
                                        TrayID: $check3.data('tray-id')
                                    };

                                    tray2.Children.push(tray3);
                                }
                            });

                            tray.Children.push(tray2);
                        }
                    });

                    exports.push(tray);
                }
            });

            if (exports.length == 0) {
                alert('No trays selected to export');
                return;
            }

            $('#please-wait-modal').modal('show');
            analytics.trayConsolidationDownload(specialtyId,
                trayId,
                maxSize,
                minCards,
                minConsolidationInstances,
                minTargetInstances,
                overlap,
                reallocation,
                group,
                exports,
                function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Tray Consolidation.csv';
                    var contentType = 'data: application/csv';
                    download(data, filename, contentType);
                });
        };

        var renderTrayReductionSummary = function (data) {
            var $report = $('#report-content').find('.embedded-report[data-report="Tray Reduction Summary"]');
            $report.html(compiledTrayReductionSummary(data.Parameters));
            $report.find('.select2').select2({ width: '400px' });

            $report.on('click', '.run-report', renderTrayReductionSummaryData);
        };

        var renderTrayReductionSummaryData = function () {
            var $target = $(this);
            var $report = $('#report-content').find('.embedded-report[data-report="Tray Reduction Summary"]');
            var specialtyId = $report.find('.rationalization-specialty').val();
            
            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.trayReductionSummary(specialtyId,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $('#tray-reduction-summary');
                        $report.html(compiledReportOutputTemplate( data ));
                    });
            } else {
                analytics.trayReductionSummaryExport(specialtyId,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Tray Reduction Summary.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

    var renderTrayRationalization = function(data) {
        var $report = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
        $report.html(compiledTrayRationalization(data.Parameters));
        $report.find('.select2').select2({ width: '400px' })
                .on('change', refreshTrayRationalizationData);
        
        $report.on('click', '.run-report', renderTrayRationalizationData);
    };

    var refreshTrayRationalizationData = function() {
        var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
        var specialtyId = $trayRationalization.find('.rationalization-specialty').val();
        
        refreshSurgeon(specialtyId, $trayRationalization.find('.rationalization-surgeon'));
        refreshMetrics(categoryId, $trayRationalization.find('.rationalization-metric'));
    };

    var renderTrayRationalizationData = function () {
        var $target = $(this);
        var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Tray Rationalization"]');
        var specialtyId = $trayRationalization.find('.rationalization-specialty').val();
        var surgeonId = $trayRationalization.find('.rationalization-surgeon').val();
        var trayId = $trayRationalization.find('.rationalization-tray').val();
        var trayTypeId = $trayRationalization.find('.rationalization-tray-type').val();
        var vendorTray = $trayRationalization.find('.rationalization-vendor-tray').val();
        var cardCategoryId = $trayRationalization.find('.rationalization-card-category').val();
        var cardId = null;
        var metricId = $trayRationalization.find('.rationalization-metric').val();
        var minSize = $trayRationalization.find('.rationalization-min-size').val();
        var order = $trayRationalization.find('.rationalization-order').val();

        var fieldCase = $trayRationalization.find('.field-case').is(':checked');
        var fieldInstrument = $trayRationalization.find('.field-instrument').is(':checked');
        var fieldUsage = $trayRationalization.find('.field-usage').is(':checked');
        var fieldTray = $trayRationalization.find('.field-tray').is(':checked');

        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.trayRationalization(specialtyId,
                surgeonId,
                trayId,
                trayTypeId,
                vendorTray,
                cardCategoryId,
                cardId,
                metricId,
                minSize,
                order,
                fieldCase,
                fieldInstrument,
                fieldUsage,
                fieldTray,
                null, // answers
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#tray-rationalization');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.trayRationalizationExport(specialtyId,
                surgeonId,
                trayId,
                trayTypeId,
                vendorTray,
                cardCategoryId,
                cardId,
                metricId,
                minSize,
                order,
                fieldCase,
                fieldInstrument,
                fieldUsage,
                fieldTray,
                null, // answers
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Tray Rationalization.pdf';
                    var contentType = 'data: application/pdf';
                    download(data, filename, contentType);
                });
        }
        };

        var renderVendorTrayRationalization = function (data) {
            var $report = $('#report-content').find('.embedded-report[data-report="Vendor Tray Rationalization"]');
            $report.html(compiledVendorTrayRationalization(data.Parameters));
            $report.find('.select2').select2({ width: '400px' })
                .on('change', refreshVendorTrayRationalizationData);

            $report.on('click', '.run-report', renderVendorTrayRationalizationData);
        };

        var refreshVendorTrayRationalizationData = function () {
            var $vendorTrayRationalization = $('#report-content').find('.embedded-report[data-report="Vendor Tray Rationalization"]');
            var specialtyId = $vendorTrayRationalization.find('.rationalization-specialty').val();
            var caseProfileId = $vendorTrayRationalization.find('.rationalization-profile').val();
            var questionId = $vendorTrayRationalization.find('.rationalization-question').val();

            refreshSurgeon(specialtyId, $vendorTrayRationalization.find('.rationalization-surgeon'));
            refreshQuestions(caseProfileId, $vendorTrayRationalization.find('.rationalization-question'));
            refreshAnswers(caseProfileId, questionId, $vendorTrayRationalization.find('.rationalization-answer'));
            refreshMetrics(categoryId, $vendorTrayRationalization.find('.rationalization-metric'));
        };

        var renderVendorTrayRationalizationData = function () {
            var $target = $(this);
            var $trayRationalization = $('#report-content').find('.embedded-report[data-report="Vendor Tray Rationalization"]');
            var specialtyId = $trayRationalization.find('.rationalization-specialty').val();
            var surgeonId = $trayRationalization.find('.rationalization-surgeon').val();
            var trayId = $trayRationalization.find('.rationalization-tray').val();
            var cardCategoryId = $trayRationalization.find('.rationalization-card-category').val();
            var minSize = $trayRationalization.find('.rationalization-min-size').val();
            var startDate = $trayRationalization.find('.rationalization-start-date').val();
            var endDate = $trayRationalization.find('.rationalization-end-date').val();
            var caseProfileId = $trayRationalization.find('.rationalization-profile').val();
            var questionId = $trayRationalization.find('.rationalization-question').val();
            var answerId = $trayRationalization.find('.rationalization-answer').val();
            var metricId = $trayRationalization.find('.rationalization-metric').val();
            var order = $trayRationalization.find('.rationalization-order').val();

            var fieldCase = $trayRationalization.find('.field-case').is(':checked');
            var fieldInstrument = $trayRationalization.find('.field-instrument').is(':checked');
            var fieldUsage = $trayRationalization.find('.field-usage').is(':checked');
            var fieldTray = $trayRationalization.find('.field-tray').is(':checked');

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.vendorTrayRationalization(specialtyId,
                    surgeonId,
                    trayId,
                    cardCategoryId,
                    minSize,
                    startDate,
                    endDate,
                    caseProfileId,
                    questionId,
                    answerId,
                    metricId,
                    order,
                    fieldCase,
                    fieldInstrument,
                    fieldUsage,
                    fieldTray,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $('#vendor-tray-rationalization');
                        $report.html(compiledReportOutputTemplate(data));
                    });
            } else {
                analytics.vendorTrayRationalizationExport(specialtyId,
                    surgeonId,
                    trayId,
                    cardCategoryId,
                    minSize,
                    startDate,
                    endDate,
                    caseProfileId,
                    questionId,
                    answerId,
                    metricId,
                    type,
                    order,
                    fieldCase,
                    fieldInstrument,
                    fieldUsage,
                    fieldTray,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Vendor Tray Rationalization.pdf';
                        var contentType = 'data: application/pdf';
                        download(data, filename, contentType);
                    });
            }
        };

    var renderTrayScope = function(data) {
         var $trayScope = $('#report-content').find('.embedded-report[data-report="Tray Scope Report"]');
        $trayScope.html(compiledTrayScope(data.Parameters));
        $trayScope.find('.select2').select2({ width: '400px' })
                .on('change', refreshTrayScopeData);
        
        $trayScope.on('click', '.run-report', renderTrayScopeData);
    };

    var refreshTrayScopeData = function() {
        var $trayScope = $('#report-content').find('.embedded-report[data-report="Tray Scope Report"]');
        var specialtyId = $trayScope.find('.rationalization-specialty').val();
        
        refreshSurgeon(specialtyId, $trayScope.find('.rationalization-surgeon'));
    };

    var renderTrayScopeData = function () {
        var $target = $(this);
        var $trayScope = $('#report-content').find('.embedded-report[data-report="Tray Scope Report"]');
        var specialtyId = $trayScope.find('.rationalization-specialty').val();
        var surgeonId = $trayScope.find('.rationalization-surgeon').val();
        var trayId = $trayScope.find('.rationalization-tray').val();
        var group = $trayScope.find('.rationalization-group').val();
        
        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.trayScope(specialtyId,
                surgeonId,
                trayId,
                group,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#tray-scope');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.trayScopeExport(specialtyId,
                surgeonId,
                trayId,
                group,
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Tray Scope.pdf';
                    var contentType = 'data: application/pdf';
                    download(data, filename, contentType);
                });
        }
    };

        var renderInstrumentUsage = function (data) {
            var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
            $instrumentUsage.html(compiledInstrumentUsage(data.Parameters));
            $instrumentUsage.find('.select2').select2({ width: '400px' })
                .on('change', refreshInstrumentUsageData);

            $instrumentUsage.find('.rationalization-instrument').select2({
                width: '400px',
                ajax: {
                    delay: 250,
                    url: OpFlow.ApiBaseUrl + '/api/item/instrumentsPaged',
                    headers: {
                        'Authorization': 'Bearer ' + localStorage.access_token,
                        'Content-Type': 'application/json'
                    }
                }
            }).on('change', refreshInstrumentUsageData);

            $instrumentUsage.on('click', '.rationalization-clear', clearInstrumentUsage);

            $instrumentUsage.on('click', '.run-report', renderInstrumentUsageData);
        };

        var clearInstrumentUsage = function () {
            var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
            $instrumentUsage.find('select').val(null);

            var $report = $('#instrument-usage-report');
            $report.html(compiledReportOutputTemplate(null));
        };

        var refreshInstrumentUsageData = function () {
            var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
            var specialtyId = $instrumentUsage.find('.rationalization-specialty').val();

            refreshSurgeon(specialtyId, $instrumentUsage.find('.rationalization-surgeon'));
        };

        var renderInstrumentUsageData = function () {
            var $target = $(this);
            var $instrumentUsage = $('#report-content').find('.embedded-report[data-report="Instrument Usage"]');
            var specialtyId = $instrumentUsage.find('.rationalization-specialty').val();
            var surgeonId = $instrumentUsage.find('.rationalization-surgeon').val();
            var categoryId = $instrumentUsage.find('.rationalization-category').val();
            var procedureId = $instrumentUsage.find('.rationalization-procedure').val();
            var cpt = $instrumentUsage.find('.rationalization-cpt').val();
            var trayId = $instrumentUsage.find('.rationalization-tray').val();
            var instrumentId = $instrumentUsage.find('.rationalization-instrument').val();
            var order = $instrumentUsage.find('.rationalization-order').val();
            var group = $instrumentUsage.find('.rationalization-group').val();

            var type = $target.data('type');

            if (group == 'i' && type != 'CSV') {
                alert('Instrument grouping level only supported for CSV exports.');
                return;
            }

            $('#please-wait-modal').modal('show');

            if (type == 'PNG') {
                analytics.instrumentUsage(specialtyId,
                    surgeonId,
                    categoryId,
                    procedureId,
                    cpt,
                    trayId,
                    instrumentId,
                    order,
                    group,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $('#instrument-usage-report');
                        $report.html(compiledReportOutputTemplate(data));
                    });
            } else {
                analytics.instrumentUsageExport(specialtyId,
                    surgeonId,
                    categoryId,
                    procedureId,
                    cpt,
                    trayId,
                    instrumentId,
                    type,
                    order,
                    group,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Instrument Usage.pdf';
                        var contentType = 'data: application/pdf';
                        if (type == 'CSV') {
                            filename = 'Instrument Usage.csv';
                            contentType = 'data: application/csv';
                        }
                        download(data, filename, contentType);
                    });
            }
        };

        var renderDisposableUsage = function (data) {
            var $disposableUsage = $('#report-content').find('.embedded-report[data-report="Disposable Usage"]');
            $disposableUsage.html(compiledDisposableUsage(data.Parameters));
            $disposableUsage.find('.select2').select2({ width: '400px' })
                .on('change', refreshDisposableUsageData);

            $disposableUsage.find('.rationalization-instrument').select2({
                width: '400px',
                ajax: {
                    delay: 250,
                    url: OpFlow.ApiBaseUrl + '/api/item/instrumentsPaged',
                    headers: {
                        'Authorization': 'Bearer ' + localStorage.access_token,
                        'Content-Type': 'application/json'
                    }
                }
            }).on('change', refreshDisposableUsageData);

            $disposableUsage.on('click', '.rationalization-clear', clearDisposableUsage);

            $disposableUsage.on('click', '.run-report', renderDisposableUsageData);
        };

        var clearDisposableUsage = function () {
            var $disposableUsage = $('#report-content').find('.embedded-report[data-report="Disposable Usage"]');
            $disposableUsage.find('select').val(null);

            var $report = $('#disposable-usage-report');
            $report.html(compiledReportOutputTemplate(null));
        };

        var refreshDisposableUsageData = function () {
            var $disposableUsage = $('#report-content').find('.embedded-report[data-report="Disposable Usage"]');
            var specialtyId = $disposableUsage.find('.rationalization-specialty').val();
            var surgeonId = $disposableUsage.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $disposableUsage.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $disposableUsage.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $disposableUsage.find('.rationalization-card-category'));
        };

        var renderDisposableUsageData = function () {
            var $target = $(this);
            var $disposableUsage = $('#report-content').find('.embedded-report[data-report="Disposable Usage"]');
            var specialtyId = $disposableUsage.find('.rationalization-specialty').val();
            var surgeonId = $disposableUsage.find('.rationalization-surgeon').val();
            var cardId = $disposableUsage.find('.rationalization-card').val();
            var cardCategoryId = $disposableUsage.find('.rationalization-card-category').val();
            var order = $disposableUsage.find('.rationalization-order').val();
            
            var type = $target.data('type');
            $('#please-wait-modal').modal('show');

            if (type == 'PNG') {
                analytics.disposableUsage(specialtyId,
                    surgeonId,
                    cardId,
                    cardCategoryId,
                    order,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $('#disposable-usage-report');
                        $report.html(compiledReportOutputTemplate(data));
                    });
            } else {
                analytics.disposableUsageExport(specialtyId,
                    surgeonId,
                    cardId,
                    cardCategoryId,
                    type,
                    order,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Disposable Usage.pdf';
                        var contentType = 'data: application/pdf';
                        if (type == 'CSV') {
                            filename = 'Disposable Usage.csv';
                            contentType = 'data: application/csv';
                        }
                        download(data, filename, contentType);
                    });
            }
        };


    var renderVendorConcordanceReport = function(data) {
        var $vendorConcordanceReport = $('#report-content').find('.embedded-report[data-report="Vendor Tray Concordance Report"]');
        $vendorConcordanceReport.html(compiledVendorTrayConcordanceTemplate(data.Parameters));
        $vendorConcordanceReport.find('.select2').select2({ width: '400px' })
                .on('change', refreshVendorConcordanceReportData);

        $vendorConcordanceReport.on('click', '.run-report', renderVendorConcordanceReportData);
    };

    var refreshVendorConcordanceReportData = function() {
        var $vendorConcordanceReport = $('#report-content').find('.embedded-report[data-report="Vendor Tray Concordance Report"]');
        var specialtyId = $vendorConcordanceReport.find('.rationalization-specialty').val();
        var surgeonId = $vendorConcordanceReport.find('.rationalization-surgeon').val();
        var caseProfileId = $vendorConcordanceReport.find('.rationalization-profile').val();
        var questionId = $vendorConcordanceReport.find('.rationalization-question').val();
        var trayId = $vendorConcordanceReport.find('.rationalization-tray').val();
        var categoryId = $vendorConcordanceReport.find('.rationalization-card-category').val();
        
        refreshSurgeon(specialtyId, $vendorConcordanceReport.find('.rationalization-surgeon'));
        refreshQuestions(caseProfileId, $vendorConcordanceReport.find('.rationalization-question'));
        refreshAnswers(caseProfileId, questionId, $vendorConcordanceReport.find('.rationalization-answer'));
        refreshUsedCard(surgeonId, trayId, categoryId, $vendorConcordanceReport.find('.rationalization-card'));
        refreshMetrics(categoryId, $vendorConcordanceReport.find('.rationalization-metric'));
    };

    var renderVendorConcordanceReportData = function () {
        var $target = $(this);
        var $vendorConcordanceReport = $('#report-content').find('.embedded-report[data-report="Vendor Tray Concordance Report"]');
        var specialtyId = $vendorConcordanceReport.find('.rationalization-specialty').val();
        var surgeonId = $vendorConcordanceReport.find('.rationalization-surgeon').val();
        var procedureId = $vendorConcordanceReport.find('.rationalization-procedure').val();
        var trayId = $vendorConcordanceReport.find('.rationalization-tray').val();
        var trayTypeId = $vendorConcordanceReport.find('.rationalization-tray-type').val();
        var vendorTray = $vendorConcordanceReport.find('.rationalization-vendor-tray').val();
        var cardCategoryId = $vendorConcordanceReport.find('.rationalization-card-category').val();
        var cardId = $vendorConcordanceReport.find('.rationalization-card').val();
        var metricId = $vendorConcordanceReport.find('.rationalization-metric').val();
        var instruments = $vendorConcordanceReport.find('.rationalization-instrument').val();
        var caseProfileId = $vendorConcordanceReport.find('.rationalization-profile').val();
        var questionId = $vendorConcordanceReport.find('.rationalization-question').val();
        var answerId = $vendorConcordanceReport.find('.rationalization-answer').val();
        var order = $vendorConcordanceReport.find('.rationalization-order').val();
        var group = $vendorConcordanceReport.find('.rationalization-group').val();
        
        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.vendorTrayConcordanceReport(specialtyId,
                surgeonId,
                procedureId,
                trayId,
                trayTypeId,
                vendorTray,
                cardCategoryId,
                cardId,
                metricId,
                instruments,
                caseProfileId,
                questionId,
                answerId,
                order,
                group,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#vendor-tray-concordance-report');
                    var $summary = $('#vendor-concordance-report-summary');
                    $report.html(compiledHorizontalOutputTemplate(data.Images));
                    $summary.html(compiledTrayConcordanceReportSummary(data.Summary));
                });
        } else {
            analytics.vendorTrayConcordanceReportExport(specialtyId,
                surgeonId,
                procedureId,
                trayId,
                trayTypeId,
                vendorTray,
                cardCategoryId,
                cardId,
                metricId,
                instruments,
                caseProfileId,
                questionId,
                answerId,
                order,
                group,
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Concordance Report.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
        }
        };

        var renderOPPSummaryReport = function (data) {
            var $oppSummaryReport = $('#report-content').find('.embedded-report[data-report="OPP Summary Report"]');
            $oppSummaryReport.html(compiledOPPSummaryTemplate(data.Parameters));
            $oppSummaryReport.find('.select2').select2({ width: '400px' })
                .on('change', refreshOPPSummaryReportData);

            $oppSummaryReport.on('click', '.run-report', renderOPPSummaryReportData);
        };

        var refreshOPPSummaryReportData = function () {
            var $oppSummaryReport = $('#report-content').find('.embedded-report[data-report="OPP Summary Report"]');
            var specialtyId = $oppSummaryReport.find('.rationalization-specialty').val();

            refreshProcedureProfile(specialtyId, $oppSummaryReport.find('.rationalization-profile'));
            refreshSurgeon(specialtyId, $oppSummaryReport.find('.rationalization-surgeon'));
        };

        var renderOPPSummaryReportData = function () {
            var $target = $(this);
            var $oppSummaryReport = $('#report-content').find('.embedded-report[data-report="OPP Summary Report"]');
            var $oppSummaryOutput = $('#report-content').find('.embedded-report[data-report="OPP Summary Report"]');
            var procedureProfileId = $oppSummaryReport.find('.rationalization-profile').val();
            var specialtyId = $oppSummaryReport.find('.rationalization-specialty').val();
            var procedureId = $oppSummaryReport.find('.rationalization-cpt').val();
            var surgeonId = $oppSummaryReport.find('.rationalization-surgeon').val();
            var metricId = $oppSummaryReport.find('.rationalization-metric').val();

            if (procedureProfileId == null) {
                alert('Please select profile to study');
                return;
            }

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.oppSummaryReport(procedureProfileId,
                    specialtyId,
                    procedureId,
                    surgeonId,
                    metricId,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $summary = $('.opp-summary-pnl');
                        var $report = $('#opp-summary-report-summary');
                        $summary.html(compiledOPPSummaryOutput(data));
                        //$report.html(compiledHorizontalOutputTemplate(data.Images));
                    });
            } else {
                analytics.oppSummaryReportExport(procedureProfileId,
                    specialtyId,
                    procedureId,
                    surgeonId,
                    metricId,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'OPP Summary Report.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

    var renderTrayConcordanceReport = function (data) {
        var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Tray Concordance Report"]');
        $concordanceReport.html(compiledTrayConcordanceReport(data.Parameters));
        $concordanceReport.find('.select2').select2({ width: '400px' })
            .on('change', refreshTrayConcordanceReportData);

        $concordanceReport.on('click', '.run-report', renderTrayConcordanceReportData);
    };

    var refreshTrayConcordanceReportData = function () {
        var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Tray Concordance Report"]');
        var specialtyId = $concordanceReport.find('.rationalization-specialty').val();
        var surgeonId = $concordanceReport.find('.rationalization-surgeon').val();
        var trayId = $concordanceReport.find('.rationalization-tray').val();
        var categoryId = $concordanceReport.find('.rationalization-card-category').val();
        var procedureId = $concordanceReport.find('.rationalization-procedure').val();

        refreshSurgeon(specialtyId, $concordanceReport.find('.rationalization-surgeon'));
        refreshMetrics(categoryId, $concordanceReport.find('.rationalization-metric'));
        refreshUsedCard(surgeonId, trayId, categoryId, $concordanceReport.find('.rationalization-card'));
    };

    var renderTrayConcordanceReportData = function () {
        var $target = $(this);
        var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Tray Concordance Report"]');
        var specialtyId = $concordanceReport.find('.rationalization-specialty').val();
        var surgeonId = $concordanceReport.find('.rationalization-surgeon').val();
        var procedureId = $concordanceReport.find('.rationalization-procedure').val();
        var trayId = $concordanceReport.find('.rationalization-tray').val();
        var trayTypeId = $concordanceReport.find('.rationalization-tray-type').val();
        var vendorTray = $concordanceReport.find('.rationalization-tray-type').val();
        var cardCategoryId = $concordanceReport.find('.rationalization-card-category').val();
        var cardId = $concordanceReport.find('.rationalization-card').val();
        var metricId = $concordanceReport.find('.rationalization-metric').val();
        var instruments = $concordanceReport.find('.rationalization-instrument').val();
        var roomGroupId = $concordanceReport.find('.rationalization-room-group').val();
        var label = $concordanceReport.find('.rationalization-label').val();
        var showMax = $concordanceReport.find('.rationalization-max').is(':checked');
        var order = $concordanceReport.find('.rationalization-order').val();

        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.trayConcordanceReport(specialtyId,
                surgeonId,
                procedureId,
                trayId,
                trayTypeId,
                vendorTray,
                cardCategoryId,
                cardId,
                metricId,
                instruments,
                roomGroupId,
                showMax,
                label,
                order,
                function (data) {
                    var $report = $('#tray-concordance-report');
                    var $summary = $('#tray-concordance-report-summary');
                    var $legend = $('#tray-concordance-report-legend');

                    if (showMax)
                        $('#tray-concordance-report-summary').show();
                    else
                        $('#tray-concordance-report-summary').hide();

                    $('#please-wait-modal').modal('hide');

                    if (data.Error) {
                        $report.html('');
                        $summary.html('');
                        $legend.html('No parameters selected');
                        return;
                    }

                    $report.html(compiledHorizontalOutputTemplate(data.Images));
                    $summary.html(compiledTrayConcordanceReportSummary(data.Summary));
                    $legend.html(compiledConcordanceReportLegend(data.Summary.Items));
                });
        } else {
            analytics.trayConcordanceReportExport(specialtyId,
                surgeonId,
                procedureId,
                trayId,
                trayTypeId,
                vendorTray,
                cardCategoryId,
                cardId,
                metricId,
                instruments,
                roomGroupId,
                showMax,
                label,
                order,
                type,
                function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Tray Concordance Report.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
        }
    };

    var renderSupplyConcordanceReport = function (data) {
            var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Supply Concordance Report"]');
            $concordanceReport.html(compiledSupplyConcordanceReport(data.Parameters));
            $concordanceReport.find('.select2').select2({ width: '400px' })
                .on('change', refreshSupplyConcordanceReportData);

            $concordanceReport.on('click', '.run-report', renderSupplyConcordanceReportData);
        };

        var refreshSupplyConcordanceReportData = function () {
            var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Supply Concordance Report"]');
            var specialtyId = $concordanceReport.find('.rationalization-specialty').val();
            var surgeonId = $concordanceReport.find('.rationalization-surgeon').val();
            var trayId = $concordanceReport.find('.rationalization-tray').val();
            var categoryId = $concordanceReport.find('.rationalization-card-category').val();

            refreshSurgeon(specialtyId, $concordanceReport.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $concordanceReport.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $concordanceReport.find('.rationalization-card-category'));
        };

        var renderSupplyConcordanceReportData = function () {
            var $target = $(this);
            var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Supply Concordance Report"]');
            var specialtyId = $concordanceReport.find('.rationalization-specialty').val();
            var surgeonId = $concordanceReport.find('.rationalization-surgeon').val();
            var procedureId = $concordanceReport.find('.rationalization-procedure').val();
            var trayId = $concordanceReport.find('.rationalization-tray').val();
            var cardCategoryId = $concordanceReport.find('.rationalization-card-category').val();
            var cardId = $concordanceReport.find('.rationalization-card').val();
            var instruments = $concordanceReport.find('.rationalization-instrument').val();
            var label = $concordanceReport.find('.rationalization-label').val();
            var order = $concordanceReport.find('.rationalization-order').val();
            var showSummary = $concordanceReport.find('.rationalization-show-summary').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.supplyConcordanceReport(specialtyId,
                    surgeonId,
                    procedureId,
                    trayId,
                    cardCategoryId,
                    cardId,
                    instruments,
                    label,
                    order,
                    function (data) {
                        $('#please-wait-modal').modal('hide');
                        var $report = $('#supply-concordance-report');
                        var $summary = $('#supply-concordance-report-summary');
                        var $legend = $('#supply-concordance-report-legend');

                        if (showSummary == 'S') {
                            $summary.show();
                        } else {
                            $summary.hide();
                        }

                        $report.html(compiledHorizontalOutputTemplate(data.Images));
                        $summary.html(compiledSupplyConcordanceReportSummary(data.Summary));
                        $legend.html(compiledConcordanceReportLegend(data.Summary.Items));
                    });
            } else {
                analytics.supplyConcordanceReportExport(specialtyId,
                    surgeonId,
                    procedureId,
                    trayId,
                    cardCategoryId,
                    cardId,
                    instruments,
                    label,
                    order,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Supply Concordance Report.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

    var renderSupplyWaste = function (data) {
        var $supplyWaste = $('#report-content').find('.embedded-report[data-report="Supply Waste Report"]');
        $supplyWaste.html(compiledSupplyWasteTemplate(data.Parameters));
        $supplyWaste.find('.select2').select2({ width: '400px' })
            .on('change', refreshSupplyWasteData);

        $supplyWaste.on('click', '.run-report', renderSupplyWasteData);
    };

    var refreshSupplyWasteData = function() {
        var $supplyWaste = $('#report-content').find('.embedded-report[data-report="Supply Waste Report"]');
        var specialtyId = $supplyWaste.find('.rationalization-specialty').val();
        var surgeonId = $supplyWaste.find('.rationalization-surgeon').val();
        
        refreshSurgeon(specialtyId, $supplyWaste.find('.rationalization-surgeon'));
        refreshCard(surgeonId, $supplyWaste.find('.rationalization-card'));
        refreshProcedureGroup(specialtyId, $supplyWaste.find('.rationalization-card-category'));
    };

    var renderSupplyWasteData = function() {
        var $target = $(this);
        var $supplyWaste = $('#report-content').find('.embedded-report[data-report="Supply Waste Report"]');
        var startDate = $supplyWaste.find('.rationalization-start-date').val();
        var endDate = $supplyWaste.find('.rationalization-end-date').val();
        var specialtyId = $supplyWaste.find('.rationalization-specialty').val();
        var surgeonId = $supplyWaste.find('.rationalization-surgeon').val();
        var cardId = $supplyWaste.find('.rationalization-card').val();
        var itemId = $supplyWaste.find('.rationalization-item').val();
        var minCost = $supplyWaste.find('.rationalization-cost').val();
        var minOpen = $supplyWaste.find('.rationalization-min-open').val();
        var minHold = $supplyWaste.find('.rationalization-min-hold').val();
        var groupBy = $supplyWaste.find('.rationalization-group').val();
        
        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.supplyWaste(startDate,
                endDate,
                specialtyId,
                surgeonId,
                cardId,
                itemId,
                minCost,
                minOpen,
                minHold,
                groupBy,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#supply-waste');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.supplyWasteExport(startDate,
                endDate,
                specialtyId,
                surgeonId,
                cardId,
                itemId,
                minCost,
                minOpen,
                minHold,
                groupBy,
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Supply Waste.pdf';
                    var contentType = 'data: application/pdf';
                    download(data, filename, contentType);
                });
        }

        };

        var renderServiceLineReview = function (data) {
            var $serviceLine = $('#report-content').find('.embedded-report[data-report="Service Line Review"]');
            $serviceLine.html(compiledServiceLineReview(data.Parameters));
            $serviceLine.find('.select2').select2({ width: '400px' }).on('change', refreshServiceLineReviewData);
            $serviceLine.find('.result-toggle').on('click', updateServiceLineReviewToggles);
            
            $serviceLine.on('click', '.run-report', renderServiceLineReviewData);
        };

        var refreshServiceLineReviewData = function () {
            var $serviceLine = $('#report-content').find('.embedded-report[data-report="Service Line Review"]');
            var specialtyId = $serviceLine.find('.rationalization-specialty').val();
            var surgeonId = $serviceLine.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $serviceLine.find('.rationalization-surgeon'));
            refreshUsedCard(surgeonId, null, null, $serviceLine.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $serviceLine.find('.rationalization-card-category'));
        };

        var updateServiceLineReviewToggles = function (e) {
            var $serviceLine = $('#report-content').find('.embedded-report[data-report="Service Line Review"]');
            var $target = $(this);

            if ($target.hasClass('field-all')) {
                if ($target.is(':checked')) {
                    $serviceLine.find('.result-toggle').prop('checked', true);
                }
            } else {
                if (!$target.is(':checked')) {
                    $serviceLine.find('.field-all').prop('checked', false);
                }
            }
        };

        var renderServiceLineReviewData = function () {
            var $target = $(this);
            var $serviceLine = $('#report-content').find('.embedded-report[data-report="Service Line Review"]');
            var startDate = $serviceLine.find('.rationalization-start-date').val();
            var endDate = $serviceLine.find('.rationalization-end-date').val();
            var specialtyId = $serviceLine.find('.rationalization-specialty').val();
            var surgeonId = $serviceLine.find('.rationalization-surgeon').val();
            var cardId = $serviceLine.find('.rationalization-card').val();
            var itemId = $serviceLine.find('.rationalization-item').val();
            var cardCategoryId = $serviceLine.find('.rationalization-card-category').val();
            var minCost = $serviceLine.find('.rationalization-cost').val();
            var minOpen = $serviceLine.find('.rationalization-min-open').val();
            var minHold = $serviceLine.find('.rationalization-min-cost').val();
            var fieldAll = $serviceLine.find('.field-all').is(':checked');
            var fieldWaste = $serviceLine.find('.field-waste').is(':checked');
            var fieldOver = $serviceLine.find('.field-over').is(':checked');
            var fieldUnder = $serviceLine.find('.field-under').is(':checked');
            var groupBy = $serviceLine.find('.rationalization-group').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.serviceLineReview(startDate,
                    endDate,
                    specialtyId,
                    surgeonId,
                    cardId,
                    itemId,
                    cardCategoryId,
                    minCost,
                    minOpen,
                    minHold,
                    fieldAll, fieldWaste, fieldOver, fieldUnder,
                    groupBy,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var summary = {
                            GroupBy: groupBy,
                            Summary: data.Summary
                        };

                        var $report = $('#service-line-review');
                        var $summary = $('#service-line-review-summary');
                        $report.html(compiledReportOutputTemplate(data.Images));
                        $summary.html(compiledServiceLineReviewSummary(summary));
                    });
            } else {
                analytics.serviceLineReviewExport(startDate,
                    endDate,
                    specialtyId,
                    surgeonId,
                    cardId,
                    itemId,
                    cardCategoryId,
                    minCost,
                    minOpen,
                    minHold,
                    fieldAll, fieldWaste, fieldOver, fieldUnder,
                    groupBy,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Service Line Review.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }

        };

    var renderSupplyOpen = function(data) {
        var $supplyOpen = $('#report-content').find('.embedded-report[data-report="Supply Open vs Used"]');
        $supplyOpen.html(compiledSupplyOpenTemplate(data.Parameters));
        $supplyOpen.find('.select2').select2({ width: '400px' }).on('change', refreshSupplyOpenData);
        $supplyOpen.find('.result-toggle').on('click', updateSupplyOpenToggles);
        
        $supplyOpen.on('click', '.run-report', renderSupplyOpenData);
    };

    var updateSupplyOpenToggles = function (e) {
        var $supplyOpen = $('#report-content').find('.embedded-report[data-report="Supply Open vs Used"]');
        var $target = $(this);

        if ($target.hasClass('field-all')) {
            if ($target.is(':checked')) {
                $supplyOpen.find('.result-toggle').prop('checked', true);
            }
        }else {
            if (!$target.is(':checked')) {
                $supplyOpen.find('.field-all').prop('checked', false);
            }
        }
    };

    var refreshSupplyOpenData = function() {
        var $supplyOpen = $('#report-content').find('.embedded-report[data-report="Supply Open vs Used"]');
        var specialtyId = $supplyOpen.find('.rationalization-specialty').val();
        var surgeonId = $supplyOpen.find('.rationalization-surgeon').val();
        
        refreshSurgeon(specialtyId, $supplyOpen.find('.rationalization-surgeon'));
        refreshUsedCard(surgeonId, null, null, $supplyOpen.find('.rationalization-card'));
        refreshProcedureGroup(specialtyId, $supplyOpen.find('.rationalization-card-category'));
    };

    var renderSupplyOpenData = function() {
        var $target = $(this);
        var $supplyOpen = $('#report-content').find('.embedded-report[data-report="Supply Open vs Used"]');
        var startDate = $supplyOpen.find('.rationalization-start-date').val();
        var endDate = $supplyOpen.find('.rationalization-end-date').val();
        var specialtyId = $supplyOpen.find('.rationalization-specialty').val();
        var surgeonId = $supplyOpen.find('.rationalization-surgeon').val();
        var cardId = $supplyOpen.find('.rationalization-card').val();
        var itemId = $supplyOpen.find('.rationalization-item').val();
        var cardCategoryId = $supplyOpen.find('.rationalization-procedure-group').val();
        var minCost = $supplyOpen.find('.rationalization-cost').val();
        var minOpen = $supplyOpen.find('.rationalization-min-open').val();
        var minHold = $supplyOpen.find('.rationalization-min-cost').val();
        var fieldAll = $supplyOpen.find('.field-all').is(':checked');
        var fieldWaste = $supplyOpen.find('.field-waste').is(':checked');
        var fieldOver = $supplyOpen.find('.field-over').is(':checked');
        var fieldUnder = $supplyOpen.find('.field-under').is(':checked');
        var groupBy = $supplyOpen.find('.rationalization-group').val();
        
        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.supplyOpen(startDate,
                endDate,
                specialtyId,
                surgeonId,
                cardId,
                itemId,
                cardCategoryId,
                minCost,
                minOpen,
                minHold,
                fieldAll, fieldWaste, fieldOver, fieldUnder,
                groupBy,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#supply-open');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.supplyOpenExport(startDate,
                endDate,
                specialtyId,
                surgeonId,
                cardId,
                itemId,
                cardCategoryId,
                minCost,
                minOpen,
                minHold,
                fieldAll, fieldWaste, fieldOver, fieldUnder,
                groupBy,
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Supply Open.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
        }

    };

    var renderSupplyUsageVariance = function (data) {
        var $supplyUsage = $('#report-content').find('.embedded-report[data-report="Supply Usage Variance"]');
        $supplyUsage.html(compiledSupplyUsageVarianceTemplate(data.Parameters));
        $supplyUsage.find('.select2').select2({ width: '400px' })
            .on('change', refreshSupplyUsageVarianceData);

        $supplyUsage.on('click', '.run-report', renderSupplyUsageVarianceData);
    };

    var refreshSupplyUsageVarianceData = function () {
        var $supplyUsage = $('#report-content').find('.embedded-report[data-report="Supply Usage Variance"]');
        var specialtyId = $supplyUsage.find('.rationalization-specialty').val();
        var surgeonId = $supplyUsage.find('.rationalization-surgeon').val();

        refreshSurgeon(specialtyId, $supplyUsage.find('.rationalization-surgeon'));
        refreshUsedCard(surgeonId, null, null, $supplyUsage.find('.rationalization-card'));
        refreshProcedureGroup(specialtyId, $supplyUsage.find('.rationalization-card-category'));
    };

    var renderSupplyUsageVarianceData = function () {
        var $target = $(this);
        var $supplyUsage = $('#report-content').find('.embedded-report[data-report="Supply Usage Variance"]');
        var specialtyId = $supplyUsage.find('.rationalization-specialty').val();
        var surgeonId = $supplyUsage.find('.rationalization-surgeon').val();
        var cardId = $supplyUsage.find('.rationalization-card').val();
        var itemId = $supplyUsage.find('.rationalization-item').val();
        var minCost = $supplyUsage.find('.rationalization-cost').val();
        var minOpen = $supplyUsage.find('.rationalization-min-open').val();
        var minHold = $supplyUsage.find('.rationalization-min-cost').val();
        var groupBy = $supplyUsage.find('.rationalization-group').val();

        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.supplyUsageVariance(specialtyId,
                surgeonId,
                cardId,
                itemId,
                minCost,
                minOpen,
                minHold,
                groupBy,
                function (data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#supply-usage');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.supplyUsageVarianceExport(specialtyId,
                surgeonId,
                cardId,
                itemId,
                minCost,
                minOpen,
                minHold,
                groupBy,
                type,
                function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Supply Usage Variance.pdf';
                    var contentType = 'data: application/pdf';
                    download(data, filename, contentType);
                });
        }

    };

    var renderSupplyCost = function(data) {
        var $supplyCost = $('#report-content').find('.embedded-report[data-report="Supply Card Cost Report"]');
        $supplyCost.html(compiledSupplyCost(data.Parameters));
        $supplyCost.find('.select2').select2({ width: '400px' })
            .on('change', refreshSupplyCostData);
        
        $supplyCost.on('click', '.run-report', renderSupplyCostData);
    };

    var refreshSupplyCostData = function() {
        var $supplyCost = $('#report-content').find('.embedded-report[data-report="Supply Card Cost Report"]');
        var specialtyId = $supplyCost.find('.rationalization-specialty').val();
        
        refreshSurgeon(specialtyId, $supplyCost.find('.rationalization-surgeon'));
        refreshProcedureGroup(specialtyId, $supplyCost.find('.rationalization-card-category'));
    };

    var renderSupplyCostData = function() {
        var $target = $(this);
        var $supplyCost = $('#report-content').find('.embedded-report[data-report="Supply Card Cost Report"]');
        var specialtyId = $supplyCost.find('.rationalization-specialty').val();
        var surgeonId = $supplyCost.find('.rationalization-surgeon').val();
        var cardCatgoryId = $supplyCost.find('.rationalization-card-category').val();

        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.supplyCost(specialtyId,
                surgeonId,
                cardCatgoryId,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#supply-cost');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.supplyCostExport(specialtyId,
                surgeonId,
                cardCatgoryId,
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Supply Cost.pdf';
                    var contentType = 'data: application/pdf';
                    download(data, filename, contentType);
                });
        }

    };
        var renderSupplySavings = function (data) {
            var $supplyCost = $('#report-content').find('.embedded-report[data-report="Supply Savings Estimator"]');
            $supplyCost.html(compiledSupplySavingsTemplate(data.Parameters));
            $supplyCost.find('.select2').select2({ width: '400px' })
                .on('change', refreshSupplySavingsData);

            $supplyCost.on('click', '.run-report', renderSupplySavingsData);
        };

        var refreshSupplySavingsData = function () {
            var $supplyCost = $('#report-content').find('.embedded-report[data-report="Supply Savings Estimator"]');
            var specialtyId = $supplyCost.find('.rationalization-specialty').val();

            refreshSurgeon(specialtyId, $supplyCost.find('.rationalization-surgeon'));
            refreshProcedureGroup(specialtyId, $supplyCost.find('.rationalization-card-category'));
        };

        var renderSupplySavingsData = function () {
            var $target = $(this);
            var $supplyCost = $('#report-content').find('.embedded-report[data-report="Supply Savings Estimator"]');
            var specialtyId = $supplyCost.find('.rationalization-specialty').val();
            var cardCatgoryId = $supplyCost.find('.rationalization-card-category').val();
            var surgeonId = $supplyCost.find('.rationalization-surgeon').val();
            var itemId = $supplyCost.find('.rationalization-item').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.supplySavings(specialtyId,
                    cardCatgoryId,
                    surgeonId,
                    itemId,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $summary = $('#supply-savings-summary');
                        var $report = $('#supply-savings-report');
                        $summary.html(compiledSupplySavingsSummary(data.Summary));
                        $report.html(compiledReportOutputTemplate(data.Images));
                    });
            } else {
                analytics.supplySavingsExport(specialtyId,
                    cardCatgoryId,
                    surgeonId,
                    itemId,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Supply Savings Estimator.pdf';
                        var contentType = 'data: application/pdf';
                        download(data, filename, contentType);
                    });
            }

        };

    var renderCardRedundancy = function(data) {
        var $cardRedundancy = $('#report-content').find('.embedded-report[data-report="Card Instrument Redundancy"]');
        $cardRedundancy.html(compiledCardRedundancyTemplate(data.Parameters));
        $cardRedundancy.find('.select2').select2({ width: '400px' })
            .on('change', refreshCardRedundancyData);
        
        $cardRedundancy.on('click', '.run-report', renderCardRedundancyData);
    };

    var refreshCardRedundancyData = function() {
        var $cardRedundancy = $('#report-content').find('.embedded-report[data-report="Card Instrument Redundancy"]');
        var specialtyId = $cardRedundancy.find('.rationalization-specialty').val();
        var surgeonId = $cardRedundancy.find('.rationalization-surgeon').val();
        
        refreshSurgeon(specialtyId, $cardRedundancy.find('.rationalization-surgeon'));
        refreshCard(surgeonId, $cardRedundancy.find('.rationalization-card'));
        refreshProcedureGroup(specialtyId, $cardRedundancy.find('.rationalization-card-category'));
    };

    var renderCardRedundancyData = function() {
        var $target = $(this);
        var $cardRedundancy = $('#report-content').find('.embedded-report[data-report="Card Instrument Redundancy"]');
        var specialtyId = $cardRedundancy.find('.rationalization-specialty').val();
        var surgeonId = $cardRedundancy.find('.rationalization-surgeon').val();
        var cardId = $cardRedundancy.find('.rationalization-card').val();
        var minQty = $cardRedundancy.find('.rationalization-minimum').val();
        var redundancy = $cardRedundancy.find('.rationalization-redundancy').val();

        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.cardRedundancy(specialtyId,
                surgeonId,
                cardId,
                minQty,
                redundancy,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#card-redundancy');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.cardRedundancyExport(specialtyId,
                surgeonId,
                cardId,
                minQty,
                redundancy,
                type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Card Redundancy.pdf';
                    var contentType = 'data: application/pdf';
                    download(data, filename, contentType);
                });
        }
        };

        var renderProcedureRedundancy = function (data) {
            var $procedureRedundancy = $('#report-content').find('.embedded-report[data-report="Procedure Instrument Redundancy"]');
            $procedureRedundancy.html(compiledProcedureRedundancyTemplate(data.Parameters));
            $procedureRedundancy.find('.select2').select2({ width: '400px' })
                .on('change', refreshProcedureRedundancyData);

            $procedureRedundancy.on('click', '.run-report', renderProcedureRedundancyData);
        };

        var refreshProcedureRedundancyData = function () {
            var $procedureRedundancy = $('#report-content').find('.embedded-report[data-report="Procedure Instrument Redundancy"]');
            var specialtyId = $procedureRedundancy.find('.rationalization-specialty').val();
            var surgeonId = $procedureRedundancy.find('.rationalization-surgeon').val();

            refreshSurgeon(specialtyId, $procedureRedundancy.find('.rationalization-surgeon'));
            refreshCard(surgeonId, $procedureRedundancy.find('.rationalization-card'));
            refreshProcedureGroup(specialtyId, $procedureRedundancy.find('.rationalization-card-category'));
        };

        var renderProcedureRedundancyData = function () {
            var $target = $(this);
            var $procedureRedundancy = $('#report-content').find('.embedded-report[data-report="Procedure Instrument Redundancy"]');
            var specialtyId = $procedureRedundancy.find('.rationalization-specialty').val();
            var surgeonId = $procedureRedundancy.find('.rationalization-surgeon').val();
            var procedureId = $procedureRedundancy.find('.rationalization-profile').val();
            var cardId = $procedureRedundancy.find('.rationalization-card').val();
            var minQty = $procedureRedundancy.find('.rationalization-minimum').val();
            var redundancy = $procedureRedundancy.find('.rationalization-redundancy').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                analytics.procedureRedundancy(specialtyId,
                    surgeonId,
                    procedureId,
                    cardId,
                    minQty,
                    redundancy,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var $report = $('#procedure-redundancy');
                        $report.html(compiledReportOutputTemplate(data));
                    });
            } else {
                analytics.procedureRedundancyExport(specialtyId,
                    surgeonId,
                    procedureId,
                    cardId,
                    minQty,
                    redundancy,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Procedure Redundancy.pdf';
                        var contentType = 'data: application/pdf';
                        download(data, filename, contentType);
                    });
            }
        };

    var renderExcessInventory = function(data) {
        var $excessInventory = $('#report-content').find('.embedded-report[data-report="Excess Inventory for Finalized Trays"]');
        $excessInventory.html(compiledExcessInventoryTemplate(data.Parameters));
        $excessInventory.find('.select2').select2({ width: '400px' })
            .on('change', refreshExcessInventoryData);
        
        $excessInventory.on('click', '.run-report', renderExcessInventoryData);
    };

    var refreshExcessInventoryData = function() {
        var $excessInventory = $('#report-content').find('.embedded-report[data-report="Excess Inventory for Finalized Trays"]');
        var specialtyId = $excessInventory.find('.rationalization-specialty').val();
        
        refreshProposedTray(specialtyId, $excessInventory.find('.rationalization-proposed'));
    };

    var renderExcessInventoryData = function() {
        var $target = $(this);
        var $excessInventory = $('#report-content').find('.embedded-report[data-report="Excess Inventory for Finalized Trays"]');
        var specialtyId = $excessInventory.find('.rationalization-specialty').val();
        var trayProposalId = $excessInventory.find('.rationalization-proposed').val();
        var trayStatus = $excessInventory.find('.rationalization-status').val();
        var trayPhaseId = $excessInventory.find('.rationalization-phase').val();
        var groupBy = $excessInventory.find('.rationalization-group').val();
        
        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            analytics.excessInventory(specialtyId, trayProposalId, trayStatus, trayPhaseId, groupBy,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $('#excess-inventory');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            analytics.excessInventoryExport(specialtyId, trayProposalId, trayStatus, trayPhaseId, groupBy, type,
                function(data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Excess Inventory.' + type;
                    var contentType = 'data: application/pdf';
                    download(data, filename, contentType);
                });
        }

    };

    init();

    // Public API
    return {};

});