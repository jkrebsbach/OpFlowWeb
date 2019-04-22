/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'opflow/model/analytics',
    'text!opflow/view/analytics/app-content-header.html',
    'text!opflow/view/analytics/report-template.html'
], function(
    $,
    hbr,
    lodash,
    analytics,
    headerTemplate,
    reportTemplate
) {

    var compiledReportTemplate = hbr.compile(reportTemplate);
            
    var init = function() {
        var $contentAppHeading = $('#content-app-heading');

        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        $contentAppHeading.html(compiledHeaderTemplate);

        refreshPage();
    };

    var refreshPage = function() {
        analytics.getReports(function(data) {
            $('#report-content').html(compiledReportTemplate(data));
        });
    };
    
    init();

    // Public API
    return {};

});