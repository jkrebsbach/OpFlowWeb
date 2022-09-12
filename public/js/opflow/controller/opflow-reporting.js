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
    'opflow/model/opflow-reporting',
    'opflow/model/cards',
    'text!opflow/view/opflow-reporting/procedure-mix-template.html',
    'text!opflow/view/opflow-reporting/tray-concordance-report-template.html',
    'text!opflow/view/opflow-reporting/tray-concordance-report-summary.html',
    'text!opflow/view/analytics/report-output-template.html',
    'text!opflow/view/analytics/concordance-report-legend.html',
    'text!opflow/view/analytics/report-template.html',
    'text!opflow/view/analytics/horizontal-output-template.html'
], function (
    $,
    hbr,
    downloadjs,
    lodash,
    moment,
    datepicker,
    chartjs,
    select2,
    opflowReporting,
    cards,
    procedureMixTemplate,
    trayConcordanceReportTemplate,
    trayConcordanceReportSummary,
    reportOutputTemplate,
    concordanceReportLegend,
    reportTemplate,
    horizontalOutputTemplate
) {

    var compiledProcedureMix = hbr.compile(procedureMixTemplate);
    var compiledTrayConcordanceReport = hbr.compile(trayConcordanceReportTemplate);
    var compiledTrayConcordanceReportSummary = hbr.compile(trayConcordanceReportSummary);
    var compiledReportOutputTemplate = hbr.compile(reportOutputTemplate);
    var compiledHorizontalOutputTemplate = hbr.compile(horizontalOutputTemplate);
    var compiledConcordanceReportLegend = hbr.compile(concordanceReportLegend);
    var compiledReportTemplate = hbr.compile(reportTemplate);
    
    var surgeons;
    var metrics;
    var specialties;
    var procedureGroups;
    var proposedTrays;
    var procedureProfiles;
    var caseProfiles;

    var reportCategories = [
        {
            "Category": "Sampling",
            "Reports": [
                { ReportID: 1, Name: "Procedure Mix", Description: "Use to view trays used by procedure groups" },
                { ReportID: 2, Name: "Tray Concordance", Description: "Use to compare instrument usages in trays across locations" },
            ]
        }        
    ];

    var init = function () {
        var $contentAppHeading = $('#content-app-heading');

        $('#report-content').on('click', '.lnk-all-surgeons', selectSurgeons);

        refreshPage();
    };

    var refreshPage = function () {
        $('#report-content').html(compiledReportTemplate(reportCategories));

        $('#please-wait-modal').modal('show');
        opflowReporting.getReports(function (data) {
            surgeons = data.Parameters.Surgeons;
            metrics = data.Parameters.Metrics;
            specialties = data.Parameters.Specialties;
            procedureGroups = data.Parameters.CardCategories;
            proposedTrays = data.Parameters.ProposedTrays;
            caseProfiles = data.Parameters.CaseProfiles;
            procedureProfiles = data.Parameters.ProcedureProfiles;

            renderProcedureMix(data);
            renderTrayConcordanceReport(data);

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            $('#please-wait-modal').modal('hide');
        });
    };

    var refreshQuestions = function (caseProfileId, $questionSelect) {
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

        $.each(questions, function (idx, question) {
            var questionData = new Option(question.Question, question.QuestionID, false, false);
            $questionSelect.append(questionData);
        });

        $questionSelect.val('');
        $questionSelect.trigger('change');
    };

    var refreshAnswers = function (caseProfileId, questionId, $answerSelect) {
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

    var refreshProcedureProfile = function (specialtyId, $profileSelect) {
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

    var refreshSurgeon = function (specialtyId, $surgeonSelect) {
        var specialty = $surgeonSelect.data('specialty-id');

        if ($(specialtyId).not(specialty).length === 0 && $(specialty).not(specialtyId).length === 0)
            return;

        $surgeonSelect.data('specialty-id', specialtyId);

        $surgeonSelect.empty();

        $.each(surgeons, function (idx, surgeon) {
            if (specialtyId != null && !specialtyId.includes(surgeon.SpecialtyID.toString())) {
                return true;
            }

            var surgData = new Option(surgeon.Title + ' ' + surgeon.LastName + ', ' + surgeon.FirstName, surgeon.UserID, false, false);
            $surgeonSelect.append(surgData);
        });

        $surgeonSelect.val('');
        $surgeonSelect.trigger('change');
    };

    var refreshCard = function (surgeonId, $cardSelect) {
        var surgeon = $cardSelect.data('surgeon-id');

        if ($(surgeonId).not(surgeon).length === 0 && $(surgeon).not(surgeonId).length === 0)
            return;

        $cardSelect.data('surgeon-id', surgeonId).html('');

        if (surgeonId == '' || surgeonId == null) {
            var data = [{ id: '', text: 'Select surgeon' }];
            $cardSelect.select2({ 'data': data });
        } else {
            cards.search(null, surgeonId, null, null, null, function (data) {
                var options = _.map(data, function (el) {
                    return { id: el.CardID, text: el.CardDescription };
                });
                options.splice(0, 0, { id: '', text: 'All cards' });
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

    var refreshUsedCard = function (surgeonId, trayId, categoryId, $cardSelect) {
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
            cards.searchUsed(surgeonId, trayId, categoryId, function (data) {
                $('#please-wait-modal').modal('hide');

                var options = _.map(data, function (el) {
                    return { id: el.CardID, text: el.CardDescription + '-' + el.OwnerFullName + '(' + el.TimesUsedBig + ')' };
                });
                options.splice(0, 0, { id: '', text: 'All cards' });
                $cardSelect.select2({ data: options });
            });
        }

        $cardSelect.val('');
        $cardSelect.trigger('change');
    };

    var refreshProposedTray = function (specialtyId, $traySelect) {
        var specialty = $traySelect.data('specialty-id');

        var specialtySame = ($(specialtyId).not(specialty).length === 0 && $(specialty).not(specialtyId).length === 0);

        if (specialtySame)
            return;

        $traySelect.data('specialty-id', specialtyId);

        $traySelect.empty();

        $.each(proposedTrays, function (idx, proposedTray) {
            if (specialtyId != null && proposedTray.SpecialtyID != null && !specialtyId.includes(proposedTray.SpecialtyID.toString())) {
                return true;
            }

            var trayData = new Option(proposedTray.TrayName, proposedTray.TrayProposalID, false, false);
            $traySelect.append(trayData);
        });

        $traySelect.val('');
        $traySelect.trigger('change');
        };

    var refreshMetrics = function (cardCategoryId, $metricSelect) {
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

    var selectSurgeons = function (event) {
        event.preventDefault();

        var $report = $(this).closest('.embedded-report');
        var $surgeonSelect = $report.find('.rationalization-surgeon');

        var options = new Array();
        $.each($surgeonSelect.find('option'), function (idx, option) {
            if (option.value != '') {
                options.push(option.value);
            }
        });

        $surgeonSelect.val(options);
        $surgeonSelect.trigger('change');
    };

    var renderProcedureMix = function (data) {
        var $procedureMix = $('#report-content').find('.embedded-report[data-report="Procedure Mix"]');
        $procedureMix.html(compiledProcedureMix(data.Parameters));
        $procedureMix.find('.select2').select2({ width: '400px' })
            .on('change', refreshProcedureMixData);

        $procedureMix.on('click', '.run-report', renderProcedureMixData);
    };

    var refreshProcedureMixData = function () {
        var $procedureMix = $('#report-content').find('.embedded-report[data-report="Procedure Mix"]');
        var specialtyId = $procedureMix.find('.rationalization-specialty').val();
        var surgeonId = $procedureMix.find('.rationalization-surgeon').val();

        refreshSurgeon(specialtyId, $procedureMix.find('.rationalization-surgeon'));
        refreshCard(surgeonId, $procedureMix.find('.rationalization-card'));
        refreshProcedureGroup(specialtyId, $procedureMix.find('.rationalization-card-category'));
    };

    var renderProcedureMixData = function () {
        var $target = $(this);
        var $procedureMix = $('#report-content').find('.embedded-report[data-report="Procedure Mix"]');
        var specialtyId = $procedureMix.find('.rationalization-specialty').val();
        var surgeonId = $procedureMix.find('.rationalization-surgeon').val();
        var trayId = $procedureMix.find('.rationalization-tray').val();
        var itemId = $procedureMix.find('.rationalization-item').val();
        var cardCategoryId = $procedureMix.find('.rationalization-card-category').val();
        var locationId = $procedureMix.find('.rationalization-location').val();

        var type = $target.data('type');
        $('#please-wait-modal').modal('show');
        if (type == 'PNG') {
            opflowReporting.procedureMix(specialtyId,
                surgeonId,
                trayId,
                itemId,
                cardCategoryId,
                locationId,
                function (data) {
                    $('#please-wait-modal').modal('hide');

                    var $report = $procedureMix.find('.procedure-mix-pnl');
                    $report.html(compiledReportOutputTemplate(data));
                });
        } else {
            opflowReporting.procedureMixExport(specialtyId,
                surgeonId,
                trayId,
                itemId,
                cardCategoryId,
                locationId,
                type,
                function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Procedure Mix.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
        }
        };

        var renderTrayConcordanceReport = function (data) {
            var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Tray Concordance"]');
            $concordanceReport.html(compiledTrayConcordanceReport(data.Parameters));
            $concordanceReport.find('.select2').select2({ width: '400px' })
                .on('change', refreshTrayConcordanceReportData);

            $concordanceReport.on('click', '.run-report', renderTrayConcordanceReportData);
        };

        var refreshTrayConcordanceReportData = function () {
            var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Tray Concordance"]');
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
            var $concordanceReport = $('#report-content').find('.embedded-report[data-report="Tray Concordance"]');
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
            var label = $concordanceReport.find('.rationalization-label').val();
            var showMax = $concordanceReport.find('.rationalization-max').is(':checked');
            var order = $concordanceReport.find('.rationalization-order').val();
            var locationId = $concordanceReport.find('.rationalization-location').val();

            var type = $target.data('type');
            $('#please-wait-modal').modal('show');
            if (type == 'PNG') {
                opflowReporting.trayConcordance(specialtyId,
                    surgeonId,
                    procedureId,
                    trayId,
                    trayTypeId,
                    vendorTray,
                    cardCategoryId,
                    cardId,
                    metricId,
                    instruments,
                    showMax,
                    label,
                    order,
                    locationId,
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
                        $summary.html(compiledTrayConcordanceReportSummary(data.Summary.TrayData));
                        $legend.html(compiledConcordanceReportLegend(data.Summary.Items));
                    });
            } else {
                opflowReporting.trayConcordanceExport(specialtyId,
                    surgeonId,
                    procedureId,
                    trayId,
                    trayTypeId,
                    vendorTray,
                    cardCategoryId,
                    cardId,
                    metricId,
                    instruments,
                    showMax,
                    label,
                    order,
                    locationId,
                    type,
                    function (data) {
                        $('#please-wait-modal').modal('hide');

                        var filename = 'Tray Concordance Report.' + type;
                        var contentType = 'data: application/' + type;
                        download(data, filename, contentType);
                    });
            }
        };

    init();

    // Public API
    return {};

});