/**
 * /procedure-profile.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'handlebars',
    'text!opflow/view/procedure-profile/required-template.html',
    'text!opflow/view/procedure-profile/comparable-template.html'
], function ($, cards, hbr, requiredTemplate, comparableTemplate) {

        var compiledRequired = hbr.compile(requiredTemplate);
        var compiledComparable = hbr.compile(comparableTemplate);

        var init = function () {

            $('#procedure-group-select').on('change', loadProcedureGroup);

            refreshPage();
        };

        var refreshPage = function () {
            var $option = $('#procedure-group-select');
            $option.empty();

            cards.getCategories(function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    option += '<option value="' + data[i].CardCategoryID + '">' + data[i].CategoryName + '</option>';
                }
                $option.append(option);

                loadProcedureGroup();
            });
        };

        var loadProcedureGroup = function () {
            var cardCategoryId = $('#procedure-group-select').val();

            cards.getProcedureProfile(cardCategoryId, function (data) {
                $('#root-required').html(compiledRequired(data));
                $('#root-comparable').html(compiledComparable(data));
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});