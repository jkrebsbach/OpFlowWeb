/**
 * /flow.html page.
 */
define([
    'jquery',
    'handlebars',
    'select2',
    'opflow/model/procedure-profile',
    'text!opflow/view/surgeon-preferences/preference-summary-template.html',
    'text!opflow/view/surgeon-preferences/surgeon-list-template.html'
], function (
    $,
    hbr,
    select2,
        procedureProfile,
    preferenceSummaryTemplate,
    surgeonListTemplate
) {

        var _oppId = null;
        var _cardId = null;

        var compiledSummary = hbr.compile(preferenceSummaryTemplate);
        var compiledSurgeonList = hbr.compile(surgeonListTemplate);

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {
            _oppId = window.getParameterByName('oppId');
            _cardId = window.getParameterByName('cardId');
        
            refreshPage();
        };

        var refreshPage = function () {
            procedureProfile.getSurgeonPreferences(_oppId, _cardId, function (data) {
                $('#preference-summary-pnl').html(compiledSummary(data));
                
                $('#preferences-pnl').html(compiledSurgeonList(data));
                $('#peer-pnl').html(compiledSurgeonList(data));
                $('#baseline-pnl').html(compiledSurgeonList(data));
                $('#variants-pnl').html(compiledSurgeonList(data));
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});