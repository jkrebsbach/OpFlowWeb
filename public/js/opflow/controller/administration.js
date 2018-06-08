/**
 * /administration.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'opflow/model/administration',
    'text!opflow/view/administration/app-content-header.html'
], function ($, hbr, lodash, administration, headerTemplate) {

    var importTypes;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function () {

        // Admin users only
        if (OpFlow.AuthorizedUser.RoleType != 'Admin')
            window.location = '/Home.html';

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));


        // Event handler for Update Item Use Count button
        $('.main-content-row').on('change', '.import-data-type', function (e) {
            updateImportType(parseInt($(this).val()));
        });

        // Event handler for File Import submit button
        $('#file-upload-form').submit(function(e) {
            e.preventDefault();
            uploadFile();
        });

        // Populate the page with data
        refreshPage();
    };

    /**
     * Set up initial page properties
     */
    var refreshPage = function() {
        administration.getImportTypes(function(data) {
            importTypes = data;
            var importTypeSelect = $('select.import-data-type');

            $.each(importTypes,
                function(index, importType) {
                    importTypeSelect.append($('<option></option>').val(importType.ImportID)
                        .html(importType.ImportName));
                });

            updateImportType(parseInt(importTypeSelect.val()));
        });
    }

    /*
     * Import file contents to database, show validation results
     */
    var uploadFile = function() {
        var fileSource = $('#import-file-source')[0];

        if (fileSource.files.length == 0) {
            alert('Please select a file to import');
            return;
        }

        var importId = parseInt($('.import-data-type').val());
        var file = fileSource.files[0];

        var formData = new FormData();
        formData.append('filename', file, file.name);

        administration.putFile(importId, formData, function(data) {
                var tmpInt = 0;
            });
    }

    /*
     * Load details for selected import type
     */
    var updateImportType = function (importId) {
        var importType = _.find(importTypes, { ImportID: importId });

        $('.import-type-comments').text(importType.Comments);

        administration.getImportDetails(importId, function(data) {
            var fileLayoutTemplate = hbr.compile($('#file-layout-template').html());
            var importHistoryTemplate = hbr.compile($('#import-history-template').html());

            var fileLayoutContext = {
                Items: data.ImportDefinitions
            };

            $('.file-layout-container').html(fileLayoutTemplate(fileLayoutContext));

            var importHistoryContext = {
                Items: data.ImportLogs
            };

            $('.import-history-container').html(importHistoryTemplate(importHistoryContext));
        });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});