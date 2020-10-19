/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/procedure-profile-metrics',
    'text!opflow/view/procedure-profile-metrics/list.html'],
    function ($, hbr, moment, lodash, datepicker, select2, procedureProfileMetric, listTemplate) {
        /**
         * Initialize the page.
         * @return void
         */

        var _metricType;
        var compiledList = hbr.compile(listTemplate);

        var _metrics;
        
        var init = function () {
            _metricType = window.getParameterByName('type');
            if (_metricType == null)
                metricType = 'PAT';

            $('.content-app-heading').on('click', '#new-metric-btn', showCreateMetric);
            $('#new-metric-modal').on('click', '#save-new-metric-btn', insertProfileMetric);
            $('#new-answer-modal').on('click', '#save-new-answer-btn', insertProfileAnswer);

            $('#metric-content-pnl').on('click', '.delete-question', deleteProfileMetric);
            $('#metric-content-pnl').on('click', '.edit-question', showEditRow);
            $('#metric-content-pnl').on('click', '.add-answer', insertAnswer);

            $('#metric-content-pnl').on('click', '.delete-answer', deleteAnswer);
            $('#metric-content-pnl').on('click', '.add-child-question', insertChildQuestion);
            $('#metric-content-pnl').on('click', '.edit-answer', showEditRow);

            $('#metric-content-pnl').on('click', '.save-question', editQuestion);
            $('#metric-content-pnl').on('click', '.save-answer', editAnswer);
            $('#metric-content-pnl').on('click', '.cancel-edit', hideEditRow);

            if (_metricType == 'PROC')
                $('#new-metric-btn').text('New Procedure Metric');
            else if (_metricType == 'VND')
                $('#new-metric-btn').text('New Vendor Metric');
            else
                $('#new-metric-btn').text('New Patient Metric');

            refreshPage();
        };

        var refreshPage = function () {
            procedureProfileMetric.getMetrics(_metricType, function (data) {
                _metrics = metricHierarchy(data);

                $('#metric-content-pnl').html(compiledList(_metrics));

                loadAnswerDetails(_metrics);


                $.each($('#metric-content-pnl .initializable'), function (i, typeSelect) {
                    var originalValue = $(typeSelect).data('original-value');
                    if (originalValue != null && originalValue != '') {
                        $(typeSelect).val(originalValue);
                    }
                });
            });
        };

        var loadAnswerDetails = function (questions) {
            $.each(questions, function (idx, question) {
                $.each(question.Answers, function (ansIdx, ans) {
                    if (ans.ChildQuestions == null || ans.ChildQuestions.length == 0) return;

                    var $pnl = $('.sub-question-pnl[data-id="' + ans.ProcedureProfileMetricAnswerID + '"]');
                    $pnl.html(compiledList(ans.ChildQuestions));

                    loadAnswerDetails(ans.ChildQuestions);
                });
            });
        };

        var metricHierarchy = function (metrics) {
            $.each(metrics, function (idx, metric) {
                if (metric.ParentMetricID == null) {
                    return;
                }

                var parentMetric = _.find(metrics, { ProcedureProfileMetricID: metric.ParentMetricID });
                if (parentMetric == null) {
                    return;
                }

                var parentAnswer = _.find(parentMetric.Answers, { ProcedureProfileMetricAnswerID: metric.ParentMetricAnswerID });

                var parentAnswer = _.find(parentMetric.Answers, { ProcedureProfileMetricAnswerID: metric.ParentMetricAnswerID });
                if (parentAnswer == null) {
                    return;
                }

                if (parentAnswer.ChildQuestions == null) {
                    parentAnswer.ChildQuestions = new Array();
                }

                parentAnswer.ChildQuestions.push(metric);
            });

            var result = new Array();
            $.each(metrics, function (idx, metric) {
                if (metric.ParentMetricID == null) {
                    result.push(metric);
                }
            });

            return result;
        };

        var deleteProfileMetric = function (e) {
            e.preventDefault();

            var proceed = confirm('Delete this question?');
            if (!proceed)
                return;

            var metricId = $(this).closest('.read-row').data('id');
            $('#please-wait-modal').modal('show');
            procedureProfileMetric.deleteProfileMetric(metricId, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var showEditRow = function (e) {
            e.preventDefault();

            var $readRow = $(this).closest('.read-row');
            var $editRow = $readRow.next();

            $readRow.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var hideEditRow = function (e) {
            e.preventDefault();

            var $editRow = $(this).closest('.edit-row');
            var $readRow = $editRow.prev();

            $editRow.addClass('hidden');
            $readRow.removeClass('hidden');
        };

        var insertAnswer = function (e) {
            e.preventDefault();

            var metricId = $(this).closest('.read-row').data('id');
            $('#save-new-answer-btn').data('metric', metricId);

            $('#new-patient-metric-answer').val('');
            $('#new-answer-modal').modal('show');
        };

        var deleteAnswer = function (e) {
            e.preventDefault();

            var proceed = confirm('Delete this answer?');
            if (!proceed)
                return;

            var answerId = $(this).closest('.read-row').data('id');
            $('#please-wait-modal').modal('show');
            procedureProfileMetric.deleteProfileMetricAnswer(answerId, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var editQuestion = function () {
            var $metric = $(this).closest('.edit-row');
            var metricId = $metric.data('id');
            var questionOwner = $metric.find('.question-owner').val();
            var questionType = $metric.find('.question-type').val();
            var question = $metric.find('.question-text').val();

            $('#please-wait-modal').modal('show');
            procedureProfileMetric.updateProfileMetric(metricId, questionOwner, questionType, question, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var editAnswer = function () {
            var answerId = $(this).closest('.edit-row').data('id');
            var answer = $(this).closest('.edit-row').find('.answer-text').val();

            $('#please-wait-modal').modal('show');
            procedureProfileMetric.updateProfileMetricAnswer(answerId, answer, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var showCreateMetric = function () {
            $('#save-new-metric-btn').data('answer-id', '');

            $('#new-patient-metric-question').val('');
            $('#new-metric-modal').modal('show');
        };

        var insertProfileMetric = function () {
            var questionType = $('#new-question-type').val();
            var question = $('#new-patient-metric-question').val();

            if (question == '') {
                alert('Provide question');
                return;
            }

            var parentAnswerId = $('#save-new-metric-btn').data('answer-id');

            $('#new-metric-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            procedureProfileMetric.insertProfileMetric(_metricType, questionType, question, parentAnswerId, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var insertChildQuestion = function (e) {
            e.preventDefault();

            var answerId = $(this).closest('.read-row').data('id');

            $('#save-new-metric-btn').data('answer-id', answerId);
            $('#new-patient-metric-question').val('');
            $('#new-metric-modal').modal('show');
        };

        var insertProfileAnswer = function () {
            var metricId = $(this).data('metric');
            var answer = $('#new-patient-metric-answer').val();

            $('#new-answer-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            procedureProfileMetric.insertProfileMetricAnswer(metricId, answer, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });